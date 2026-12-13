import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppointmentsController } from './appointments/appointments.controller';
import { AppointmentsService } from './appointments/appointments.service';
import { AdminBootstrapService } from './admin/admin-bootstrap.service';
import { AdminController } from './admin/admin.controller';
import { AdminAuthGuard } from './admin/admin-auth.guard';
import { AdminAuthService } from './admin/admin-auth.service';
import { AdminService } from './admin/admin.service';
import { SupabaseService } from './common/supabase.service';

@Module({
  controllers: [AppController, AppointmentsController, AdminController],
  providers: [
    AppointmentsService,
    SupabaseService,
    AdminBootstrapService,
    AdminAuthService,
    AdminAuthGuard,
    AdminService,
  ],
})
export class AppModule {}
