import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { hash } from 'bcryptjs';
import type { RowDataPacket } from 'mysql2';
import { MySqlService } from '../common/mysql.service';
import { randomUUID } from 'crypto';

@Injectable()
export class AdminBootstrapService implements OnModuleInit {
  private readonly logger = new Logger(AdminBootstrapService.name);

  constructor(private readonly database: MySqlService) {}

  async onModuleInit() {
    const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SUPERADMIN_PASSWORD;
    const name = process.env.SUPERADMIN_NAME?.trim() || 'Super Administrator';

    if (!email || !password) {
      this.logger.warn('Superadmin bootstrap credentials are not configured.');
      return;
    }

    const [existing] = await this.database.query<(RowDataPacket & { id: string })[]>(
      'SELECT id FROM admin_users WHERE email = ? LIMIT 1',
      [email],
    );
    if (existing) return;

    const passwordHash = await hash(password, 12);
    try {
      await this.database.execute(
        `INSERT INTO admin_users (id, name, email, password_hash, role, is_active)
         VALUES (?, ?, ?, ?, 'superadmin', TRUE)`,
        [randomUUID(), name, email, passwordHash],
      );
    } catch (error) {
      this.logger.error(`Could not bootstrap superadmin: ${this.errorMessage(error)}`);
      return;
    }

    this.logger.log(`Bootstrapped superadmin account for ${email}.`);
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Unknown database error';
  }
}
