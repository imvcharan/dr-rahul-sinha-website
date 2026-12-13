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
import { SupabaseService } from '../common/supabase.service';
import { LoginDto } from './admin.dto';
import type { AdminUser, AuthenticatedAdmin } from './admin.types';

const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class AdminAuthService {
  private readonly logger = new Logger(AdminAuthService.name);

  constructor(private readonly supabase: SupabaseService) {}

  async login(dto: LoginDto) {
    const client = this.supabase.getClient();
    const { data: user, error } = await client
      .from('admin_users')
      .select('id,name,email,password_hash,role,is_active,last_login_at,created_at')
      .eq('email', dto.email)
      .maybeSingle();

    if (error || !user || !user.is_active || !(await compare(dto.password, user.password_hash))) {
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

    const { error: sessionError } = await client.from('admin_sessions').insert({
      id: sessionId,
      admin_user_id: user.id,
      token_hash: tokenHash(token),
      expires_at: expiresAt.toISOString(),
    });
    if (sessionError) {
      this.logger.error(`Could not create admin session: ${sessionError.message}`);
      throw new UnauthorizedException('Could not create a secure session.');
    }

    await client
      .from('admin_users')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', user.id);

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

    const client = this.supabase.getClient();
    const [{ data: user, error }, { data: session, error: sessionError }] = await Promise.all([
      client
        .from('admin_users')
        .select('id,name,email,role,is_active,last_login_at,created_at')
        .eq('id', payload.sub)
        .maybeSingle(),
      client
        .from('admin_sessions')
        .select('id,expires_at,revoked_at')
        .eq('id', payload.sessionId)
        .eq('token_hash', tokenHash(token))
        .maybeSingle(),
    ]);

    if (
      error ||
      sessionError ||
      !user ||
      !user.is_active ||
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
    await this.supabase
      .getClient()
      .from('admin_sessions')
      .update({ revoked_at: new Date().toISOString() })
      .eq('id', admin.sessionId);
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
}
