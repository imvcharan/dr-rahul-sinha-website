import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { AppointmentDto } from './appointment.dto';
import { MySqlService } from '../common/mysql.service';
import { randomUUID } from 'crypto';

@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);

  constructor(private readonly database: MySqlService) {}

  async create(appointment: AppointmentDto) {
    const id = randomUUID();
    try {
      await this.database.execute(
        `INSERT INTO appointment_requests (id, name, phone, service, preferred_date)
         VALUES (?, ?, ?, ?, ?)`,
        [id, appointment.name, appointment.phone, appointment.service, appointment.preferredDate ?? null],
      );
    } catch (error) {
      this.logger.error(`Could not save appointment request: ${this.errorMessage(error)}`);
      throw new InternalServerErrorException('We could not save your request. Please call the clinic.');
    }

    return {
      message: 'Appointment request received.',
      referenceId: id,
    };
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Unknown database error';
  }
}
