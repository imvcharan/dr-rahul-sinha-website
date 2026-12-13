import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  CreateAdminDto,
  LoginDto,
  UpdateAdminDto,
  UpdateAppointmentDto,
  UpsertContentDto,
  UpsertSeoDto,
} from './admin.dto';
import { CurrentAdmin } from './admin-auth.decorator';
import { AdminAuthGuard } from './admin-auth.guard';
import { AdminAuthService } from './admin-auth.service';
import { AdminService } from './admin.service';
import type { AuthenticatedAdmin } from './admin.types';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly authService: AdminAuthService,
    private readonly adminService: AdminService,
  ) {}

  @Post('auth/login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('auth/logout')
  @UseGuards(AdminAuthGuard)
  logout(@CurrentAdmin() admin: AuthenticatedAdmin) {
    return this.authService.logout(admin).then(() => ({ message: 'Signed out.' }));
  }

  @Get('auth/me')
  @UseGuards(AdminAuthGuard)
  me(@CurrentAdmin() admin: AuthenticatedAdmin) {
    return admin;
  }

  @Get('dashboard')
  @UseGuards(AdminAuthGuard)
  dashboard() {
    return this.adminService.dashboard();
  }

  @Get('appointments')
  @UseGuards(AdminAuthGuard)
  appointments() {
    return this.adminService.appointments();
  }

  @Patch('appointments/:id')
  @UseGuards(AdminAuthGuard)
  updateAppointment(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Req() request: Request,
  ) {
    return this.adminService.updateAppointment(id, dto, admin, request.ip ?? '');
  }

  @Get('seo')
  @UseGuards(AdminAuthGuard)
  seoPages() {
    return this.adminService.seoPages();
  }

  @Post('seo')
  @UseGuards(AdminAuthGuard)
  upsertSeo(
    @Body() dto: UpsertSeoDto,
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Req() request: Request,
  ) {
    return this.adminService.upsertSeo(dto, admin, request.ip ?? '');
  }

  @Get('content')
  @UseGuards(AdminAuthGuard)
  contentBlocks() {
    return this.adminService.contentBlocks();
  }

  @Post('content')
  @UseGuards(AdminAuthGuard)
  upsertContent(
    @Body() dto: UpsertContentDto,
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Req() request: Request,
  ) {
    return this.adminService.upsertContent(dto, admin, request.ip ?? '');
  }

  @Get('users')
  @UseGuards(AdminAuthGuard)
  users() {
    return this.adminService.users();
  }

  @Post('users')
  @UseGuards(AdminAuthGuard)
  createUser(
    @Body() dto: CreateAdminDto,
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Req() request: Request,
  ) {
    return this.adminService.createUser(dto, admin, request.ip ?? '');
  }

  @Patch('users/:id')
  @UseGuards(AdminAuthGuard)
  updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateAdminDto,
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Req() request: Request,
  ) {
    return this.adminService.updateUser(id, dto, admin, request.ip ?? '');
  }

  @Get('audit')
  @UseGuards(AdminAuthGuard)
  auditLogs() {
    return this.adminService.auditLogs();
  }
}
