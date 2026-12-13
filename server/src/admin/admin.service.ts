import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { RowDataPacket } from 'mysql2';
import { MySqlService } from '../common/mysql.service';
import {
  CreateAdminDto,
  UpdateAdminDto,
  UpdateAppointmentDto,
  UpsertContentDto,
  UpsertSeoDto,
} from './admin.dto';
import { AdminAuthService } from './admin-auth.service';
import type { AuthenticatedAdmin } from './admin.types';

type CountRow = RowDataPacket & { count: number };
type AppointmentRow = RowDataPacket & {
  id: string;
  name: string;
  phone: string;
  service: string;
  preferred_date: string | null;
  status: string;
  admin_notes: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
};
type SeoRow = RowDataPacket & {
  route: string;
  title: string;
  description: string;
  keywords: string;
  og_image: string;
  schema_type: string;
  is_indexed: number;
  updated_at: string;
  updated_by: string | null;
};
type ContentRow = RowDataPacket & {
  key: string;
  title: string;
  content: Record<string, unknown>;
  updated_at: string;
  updated_by: string | null;
};
type AdminRow = RowDataPacket & {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin';
  is_active: number;
  last_login_at: string | null;
  created_at: string;
};
type AuditRow = RowDataPacket & {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
};

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private readonly database: MySqlService,
    private readonly authService: AdminAuthService,
  ) {}

  async dashboard() {
    const [appointments, newRequests, seoPages, admins, audit] = await Promise.all([
      this.database.query<CountRow[]>('SELECT COUNT(*) AS count FROM appointment_requests'),
      this.database.query<CountRow[]>(
        "SELECT COUNT(*) AS count FROM appointment_requests WHERE status = 'new'",
      ),
      this.database.query<CountRow[]>('SELECT COUNT(*) AS count FROM seo_pages'),
      this.database.query<CountRow[]>(
        'SELECT COUNT(*) AS count FROM admin_users WHERE is_active = TRUE',
      ),
      this.database.query<AuditRow[]>(
        `SELECT id, action, entity_type, actor_email, created_at
         FROM audit_logs ORDER BY created_at DESC LIMIT 8`,
      ),
    ]);

    return {
      metrics: {
        appointments: appointments[0]?.count ?? 0,
        newRequests: newRequests[0]?.count ?? 0,
        seoPages: seoPages[0]?.count ?? 0,
        activeAdmins: admins[0]?.count ?? 0,
      },
      recentActivity: audit,
    };
  }

  async appointments() {
    return this.database.query<AppointmentRow[]>(
      'SELECT * FROM appointment_requests ORDER BY created_at DESC',
    );
  }

  async updateAppointment(id: string, dto: UpdateAppointmentDto, actor: AuthenticatedAdmin, ip: string) {
    const fields: string[] = [];
    const params: unknown[] = [];
    if (dto.status) {
      fields.push('status = ?');
      params.push(dto.status);
    }
    if (dto.adminNotes !== undefined) {
      fields.push('admin_notes = ?');
      params.push(dto.adminNotes || null);
    }
    if (dto.assignedTo) {
      fields.push('assigned_to = ?');
      params.push(dto.assignedTo);
    }
    if (!fields.length) throw new BadRequestException('No appointment changes were provided.');

    params.push(id);
    try {
      const result = await this.database.execute(
        `UPDATE appointment_requests SET ${fields.join(', ')} WHERE id = ?`,
        params,
      );
      if (!result.affectedRows) throw new NotFoundException('Appointment request not found.');
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.throwDatabaseError(error, 'Could not update the appointment request.');
    }

    const [data] = await this.database.query<AppointmentRow[]>(
      'SELECT * FROM appointment_requests WHERE id = ? LIMIT 1',
      [id],
    );
    await this.audit(actor, 'update', 'appointment', id, dto, ip);
    return data;
  }

  async seoPages() {
    const rows = await this.database.query<SeoRow[]>(
      'SELECT * FROM seo_pages ORDER BY route',
    );
    return rows.map((row) => ({ ...row, is_indexed: Boolean(row.is_indexed) }));
  }

  async upsertSeo(dto: UpsertSeoDto, actor: AuthenticatedAdmin, ip: string) {
    await this.database.execute(
      `INSERT INTO seo_pages
         (route, title, description, keywords, og_image, schema_type, is_indexed, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         description = VALUES(description),
         keywords = VALUES(keywords),
         og_image = VALUES(og_image),
         schema_type = VALUES(schema_type),
         is_indexed = VALUES(is_indexed),
         updated_by = VALUES(updated_by)`,
      [
        dto.route,
        dto.title,
        dto.description,
        dto.keywords,
        dto.ogImage,
        dto.schemaType,
        dto.isIndexed,
        actor.id,
      ],
    );
    const [data] = await this.database.query<SeoRow[]>(
      'SELECT * FROM seo_pages WHERE route = ? LIMIT 1',
      [dto.route],
    );
    await this.audit(actor, 'upsert', 'seo_page', dto.route, { route: dto.route }, ip);
    return { ...data, is_indexed: Boolean(data.is_indexed) };
  }

  async contentBlocks() {
    const rows = await this.database.query<ContentRow[]>(
      'SELECT * FROM content_blocks ORDER BY `key`',
    );
    return rows.map((row) => ({ ...row, content: this.parseJson(row.content) }));
  }

  async upsertContent(dto: UpsertContentDto, actor: AuthenticatedAdmin, ip: string) {
    await this.database.execute(
      `INSERT INTO content_blocks (` + '`key`' + `, title, content, updated_by)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         content = VALUES(content),
         updated_by = VALUES(updated_by)`,
      [dto.key, dto.title, JSON.stringify(dto.content), actor.id],
    );
    const [data] = await this.database.query<ContentRow[]>(
      'SELECT * FROM content_blocks WHERE `key` = ? LIMIT 1',
      [dto.key],
    );
    await this.audit(actor, 'upsert', 'content_block', dto.key, { key: dto.key }, ip);
    return { ...data, content: this.parseJson(data.content) };
  }

  async users() {
    const rows = await this.database.query<AdminRow[]>(
      `SELECT id, name, email, role, is_active, last_login_at, created_at
       FROM admin_users ORDER BY created_at`,
    );
    return rows.map(this.publicAdmin);
  }

  async createUser(dto: CreateAdminDto, actor: AuthenticatedAdmin, ip: string) {
    if (actor.role !== 'superadmin') {
      throw new ForbiddenException('Only superadmins can create administrator accounts.');
    }
    const passwordHash = await this.authService.hashPassword(dto.password);
    const id = randomUUID();
    try {
      await this.database.execute(
        `INSERT INTO admin_users (id, name, email, password_hash, role, is_active)
         VALUES (?, ?, ?, ?, ?, TRUE)`,
        [id, dto.name, dto.email, passwordHash, dto.role],
      );
    } catch (error) {
      if (this.isDuplicateError(error)) {
        throw new BadRequestException('An administrator with this email already exists.');
      }
      this.throwDatabaseError(error, 'Could not create the administrator.');
    }

    const [data] = await this.database.query<AdminRow[]>(
      `SELECT id, name, email, role, is_active, last_login_at, created_at
       FROM admin_users WHERE id = ? LIMIT 1`,
      [id],
    );
    await this.audit(actor, 'create', 'admin_user', id, { email: dto.email, role: dto.role }, ip);
    return this.publicAdmin(data);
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

    const fields: string[] = [];
    const params: unknown[] = [];
    if (dto.name) {
      fields.push('name = ?');
      params.push(dto.name);
    }
    if (dto.role) {
      fields.push('role = ?');
      params.push(dto.role);
    }
    if (dto.isActive !== undefined) {
      fields.push('is_active = ?');
      params.push(dto.isActive);
    }
    if (!fields.length) throw new BadRequestException('No administrator changes were provided.');

    params.push(id);
    try {
      const result = await this.database.execute(
        `UPDATE admin_users SET ${fields.join(', ')} WHERE id = ?`,
        params,
      );
      if (!result.affectedRows) throw new NotFoundException('Administrator not found.');
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.throwDatabaseError(error, 'Could not update the administrator.');
    }

    const [data] = await this.database.query<AdminRow[]>(
      `SELECT id, name, email, role, is_active, last_login_at, created_at
       FROM admin_users WHERE id = ? LIMIT 1`,
      [id],
    );
    await this.audit(actor, 'update', 'admin_user', id, dto, ip);
    return this.publicAdmin(data);
  }

  async auditLogs() {
    const rows = await this.database.query<AuditRow[]>(
      'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 250',
    );
    return rows.map((row) => ({ ...row, metadata: this.parseJson(row.metadata) }));
  }

  private async audit(
    actor: AuthenticatedAdmin,
    action: string,
    entityType: string,
    entityId: string,
    metadata: object,
    ipAddress: string,
  ) {
    try {
      await this.database.execute(
        `INSERT INTO audit_logs
           (id, actor_id, actor_email, action, entity_type, entity_id, metadata, ip_address)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          randomUUID(),
          actor.id,
          actor.email,
          action,
          entityType,
          entityId,
          JSON.stringify(metadata),
          ipAddress,
        ],
      );
    } catch (error) {
      this.logger.error(`Could not write audit log: ${this.errorMessage(error)}`);
    }
  }

  private publicAdmin(row: AdminRow) {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      isActive: Boolean(row.is_active),
      lastLoginAt: row.last_login_at,
      createdAt: row.created_at,
    };
  }

  private parseJson(value: unknown): Record<string, unknown> {
    if (typeof value === 'object' && value !== null) return value as Record<string, unknown>;
    if (typeof value === 'string') return JSON.parse(value) as Record<string, unknown>;
    return {};
  }

  private isDuplicateError(error: unknown) {
    return (
      typeof error === 'object'
      && error !== null
      && 'code' in error
      && error.code === 'ER_DUP_ENTRY'
    );
  }

  private throwDatabaseError(error: unknown, message: string): never {
    this.logger.error(`${message} ${this.errorMessage(error)}`);
    throw new InternalServerErrorException(message);
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Unknown database error';
  }
}
