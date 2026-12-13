import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { AppointmentDto } from './appointment.dto';
import { SupabaseService } from '../common/supabase.service';

@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);

  constructor(private readonly supabase: SupabaseService) {}

  async create(appointment: AppointmentDto) {
    const { data, error } = await this.supabase
      .getClient()
      .from('appointment_requests')
      .insert({
        name: appointment.name,
        phone: appointment.phone,
        service: appointment.service,
        preferred_date: appointment.preferredDate ?? null,
      })
      .select('id')
      .single();

    if (error) {
      this.logger.error(`Could not save appointment request: ${error.message}`);
      throw new InternalServerErrorException('We could not save your request. Please call the clinic.');
    }

    return {
      message: 'Appointment request received.',
      referenceId: data.id,
    };
  }
}
