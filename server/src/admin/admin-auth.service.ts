import {
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
import { createHash, randomUUID } from 'crypto';
import {
  sign,
  verify,
  type JwtPayload,
  type SignOptions,
} from 'jsonwebtoken';
import type { RowDataPacket } from 'mysql2';
import { MySqlService } from '../common/mysql.service';
import { LoginDto } from './admin.dto';
import type { AdminUser, AuthenticatedAdmin } from './admin.types';

const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class AdminAuthService {
  private readonly logger = new Logger(AdminAuthService.name);

  constructor(private readonly database: MySqlService) {}

  async login(dto: LoginDto) {
    const [user] = await this.database.query<
      (AdminUser & { password_hash: string } & RowDataPacket)[]
    >(
      `SELECT id, name, email, password_hash, role, is_active, last_login_at, created_at
       FROM admin_users WHERE email = ? LIMIT 1`,
      [dto.email],
    );

    if (!user || !user.is_active || !(await compare(dto.password, user.password_hash))) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new UnauthorizedException('Authentication is not configured.');

    const sessionId = randomUUID();
    const expiresAt = new Date(Date.now() + this.sessionDurationMs());
    const token = sign(
      { sub: user.id, email: user.email, name: user.name, role: user.role, sessionId },
      secret,
      { expiresIn: (process.env.JWT_EXPIRES_IN ?? '8h') as SignOptions['expiresIn'] },
    );

    try {
      await this.database.execute(
        `INSERT INTO admin_sessions (id, admin_user_id, token_hash, expires_at)
         VALUES (?, ?, ?, ?)`,
        [sessionId, user.id, tokenHash(token), expiresAt],
      );
    } catch (error) {
      this.logger.error(`Could not create admin session: ${this.errorMessage(error)}`);
      throw new UnauthorizedException('Could not create a secure session.');
    }

    await this.database.execute(
      'UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?',
      [user.id],
    );

    return {
      accessToken: token,
      expiresAt: expiresAt.toISOString(),
      user: this.publicUser(user),
    };
  }

  async authenticate(token: string): Promise<AuthenticatedAdmin> {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new UnauthorizedException('Authentication is not configured.');

    let payload: JwtPayload;
    try {
      payload = verify(token, secret) as JwtPayload;
    } catch {
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }

    if (!payload.sub || !payload.sessionId) {
      throw new UnauthorizedException('Invalid session.');
    }

    const [userRows, sessionRows] = await Promise.all([
      this.database.query<(AdminUser & RowDataPacket)[]>(
        `SELECT id, name, email, role, is_active, last_login_at, created_at
         FROM admin_users WHERE id = ? LIMIT 1`,
        [payload.sub],
      ),
      this.database.query<
        (RowDataPacket & { id: string; expires_at: string; revoked_at: string | null })[]
      >(
        `SELECT id, expires_at, revoked_at FROM admin_sessions
         WHERE id = ? AND token_hash = ? LIMIT 1`,
        [payload.sessionId, tokenHash(token)],
      ),
    ]);
    const user = userRows[0];
    const session = sessionRows[0];

    if (
      !user ||
      !Boolean(user.is_active) ||
      !session ||
      session.revoked_at ||
      new Date(session.expires_at).getTime() <= Date.now()
    ) {
      throw new UnauthorizedException('Your session is no longer active.');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      sessionId: session.id,
    };
  }

  async logout(admin: AuthenticatedAdmin) {
    await this.database.execute(
      'UPDATE admin_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE id = ?',
      [admin.sessionId],
    );
  }

  async hashPassword(password: string) {
    return hash(password, 12);
  }

  private publicUser(user: AdminUser & { password_hash?: string }) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.is_active,
      lastLoginAt: user.last_login_at,
      createdAt: user.created_at,
    };
  }

  private sessionDurationMs() {
    const duration = process.env.JWT_EXPIRES_IN ?? '8h';
    const match = /^(\d+)(s|m|h|d)$/.exec(duration);
    if (!match) return 8 * 60 * 60 * 1000;
    const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
    return Number(match[1]) * multipliers[match[2] as keyof typeof multipliers];
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Unknown database error';
  }
}
