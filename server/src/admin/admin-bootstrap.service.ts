import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { SupabaseService } from '../common/supabase.service';

@Injectable()
export class AdminBootstrapService implements OnModuleInit {
  private readonly logger = new Logger(AdminBootstrapService.name);

  constructor(private readonly supabase: SupabaseService) {}

  async onModuleInit() {
    const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SUPERADMIN_PASSWORD;
    const name = process.env.SUPERADMIN_NAME?.trim() || 'Super Administrator';

    if (!email || !password) {
      this.logger.warn('Superadmin bootstrap credentials are not configured.');
      return;
    }

    const client = this.supabase.getClient();
    const { data: existing } = await client
      .from('admin_users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existing) return;

    const passwordHash = await hash(password, 12);
    const { error } = await client.from('admin_users').insert({
      name,
      email,
      password_hash: passwordHash,
      role: 'superadmin',
      is_active: true,
    });

    if (error) {
      this.logger.error(`Could not bootstrap superadmin: ${error.message}`);
      return;
    }

    this.logger.log(`Bootstrapped superadmin account for ${email}.`);
  }
}
