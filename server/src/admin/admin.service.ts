import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../common/supabase.service';
import {
  CreateAdminDto,
  UpdateAdminDto,
  UpdateAppointmentDto,
  UpsertContentDto,
  UpsertSeoDto,
} from './admin.dto';
import { AdminAuthService } from './admin-auth.service';
import type { AuthenticatedAdmin } from './admin.types';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private readonly supabase: SupabaseService,
    private readonly authService: AdminAuthService,
  ) {}

  async dashboard() {
    const client = this.supabase.getClient();
    const [appointments, newRequests, seoPages, admins, audit] = await Promise.all([
      client.from('appointment_requests').select('id', { count: 'exact', head: true }),
      client
        .from('appointment_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'new'),
      client.from('seo_pages').select('id', { count: 'exact', head: true }),
      client.from('admin_users').select('id', { count: 'exact', head: true }).eq('is_active', true),
      client
        .from('audit_logs')
        .select('id,action,entity_type,actor_email,created_at')
        .order('created_at', { ascending: false })
        .limit(8),
    ]);
    this.throwOnError(appointments.error, 'Could not load appointment metrics.');
    this.throwOnError(seoPages.error, 'Could not load SEO metrics.');
    this.throwOnError(admins.error, 'Could not load administrator metrics.');
    this.throwOnError(audit.error, 'Could not load recent activity.');

    return {
      metrics: {
        appointments: appointments.count ?? 0,
        newRequests: newRequests.count ?? 0,
        seoPages: seoPages.count ?? 0,
        activeAdmins: admins.count ?? 0,
      },
      recentActivity: audit.data ?? [],
    };
  }

  async appointments() {
    const { data, error } = await this.supabase
      .getClient()
      .from('appointment_requests')
      .select('*')
      .order('created_at', { ascending: false });
    this.throwOnError(error, 'Could not load appointment requests.');
    return data ?? [];
  }

  async updateAppointment(id: string, dto: UpdateAppointmentDto, actor: AuthenticatedAdmin, ip: string) {
    const update = {
      ...(dto.status ? { status: dto.status } : {}),
      ...(dto.adminNotes !== undefined ? { admin_notes: dto.adminNotes || null } : {}),
      ...(dto.assignedTo ? { assigned_to: dto.assignedTo } : {}),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await this.supabase
      .getClient()
      .from('appointment_requests')
      .update(update)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    this.throwOnError(error, 'Could not update the appointment request.');
    if (!data) throw new NotFoundException('Appointment request not found.');
    await this.audit(actor, 'update', 'appointment', id, dto, ip);
    return data;
  }

  async seoPages() {
    const { data, error } = await this.supabase
      .getClient()
      .from('seo_pages')
      .select('*')
      .order('route');
    this.throwOnError(error, 'Could not load SEO pages.');
    return data ?? [];
  }

  async upsertSeo(dto: UpsertSeoDto, actor: AuthenticatedAdmin, ip: string) {
    const { data, error } = await this.supabase
      .getClient()
      .from('seo_pages')
      .upsert(
        {
          route: dto.route,
          title: dto.title,
          description: dto.description,
          keywords: dto.keywords,
          og_image: dto.ogImage,
          schema_type: dto.schemaType,
          is_indexed: dto.isIndexed,
          updated_at: new Date().toISOString(),
          updated_by: actor.id,
        },
        { onConflict: 'route' },
      )
      .select('*')
      .single();
    this.throwOnError(error, 'Could not save SEO metadata.');
    await this.audit(actor, 'upsert', 'seo_page', dto.route, { route: dto.route }, ip);
    return data;
  }

  async contentBlocks() {
    const { data, error } = await this.supabase
      .getClient()
      .from('content_blocks')
      .select('*')
      .order('key');
    this.throwOnError(error, 'Could not load content blocks.');
    return data ?? [];
  }

  async upsertContent(dto: UpsertContentDto, actor: AuthenticatedAdmin, ip: string) {
    const { data, error } = await this.supabase
      .getClient()
      .from('content_blocks')
      .upsert(
        {
          key: dto.key,
          title: dto.title,
          content: dto.content,
          updated_at: new Date().toISOString(),
          updated_by: actor.id,
        },
        { onConflict: 'key' },
      )
      .select('*')
      .single();
    this.throwOnError(error, 'Could not save content.');
    await this.audit(actor, 'upsert', 'content_block', dto.key, { key: dto.key }, ip);
    return data;
  }

  async users() {
    const { data, error } = await this.supabase
      .getClient()
      .from('admin_users')
      .select('id,name,email,role,is_active,last_login_at,created_at')
      .order('created_at');
    this.throwOnError(error, 'Could not load administrators.');
    return data ?? [];
  }

  async createUser(dto: CreateAdminDto, actor: AuthenticatedAdmin, ip: string) {
    if (actor.role !== 'superadmin') {
      throw new ForbiddenException('Only superadmins can create administrator accounts.');
    }
    const passwordHash = await this.authService.hashPassword(dto.password);
    const { data, error } = await this.supabase
      .getClient()
      .from('admin_users')
      .insert({
        name: dto.name,
        email: dto.email,
        password_hash: passwordHash,
        role: dto.role,
      })
      .select('id,name,email,role,is_active,last_login_at,created_at')
      .single();
    if (error?.code === '23505') throw new BadRequestException('An administrator with this email already exists.');
    this.throwOnError(error, 'Could not create the administrator.');
    if (!data) throw new InternalServerErrorException('Could not create the administrator.');
    await this.audit(actor, 'create', 'admin_user', data.id, { email: dto.email, role: dto.role }, ip);
    return data;
  }

  async updateUser(id: string, dto: UpdateAdminDto, actor: AuthenticatedAdmin, ip: string) {
    if (actor.role !== 'superadmin') {
      throw new ForbiddenException('Only superadmins can manage administrator accounts.');
    }
    if (actor.id === id && dto.role && dto.role !== 'superadmin') {
      throw new BadRequestException('You cannot remove your own superadmin role.');
    }
    if (actor.id === id && dto.isActive === false) {
      throw new BadRequestException('You cannot deactivate your own account.');
    }
    const { data, error } = await this.supabase
      .getClient()
      .from('admin_users')
      .update({
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.role ? { role: dto.role } : {}),
        ...(dto.isActive !== undefined ? { is_active: dto.isActive } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id,name,email,role,is_active,last_login_at,created_at')
      .maybeSingle();
    this.throwOnError(error, 'Could not update the administrator.');
    if (!data) throw new NotFoundException('Administrator not found.');
    await this.audit(actor, 'update', 'admin_user', id, dto, ip);
    return data;
  }

  async auditLogs() {
    const { data, error } = await this.supabase
      .getClient()
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(250);
    this.throwOnError(error, 'Could not load audit logs.');
    return data ?? [];
  }

  private async audit(
    actor: AuthenticatedAdmin,
    action: string,
    entityType: string,
    entityId: string,
    metadata: object,
    ipAddress: string,
  ) {
    const { error } = await this.supabase.getClient().from('audit_logs').insert({
      actor_id: actor.id,
      actor_email: actor.email,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
      ip_address: ipAddress,
    });
    if (error) this.logger.error(`Could not write audit log: ${error.message}`);
  }

  private throwOnError(error: { message: string } | null, message: string) {
    if (!error) return;
    this.logger.error(`${message} ${error.message}`);
    throw new InternalServerErrorException(message);
  }
}
