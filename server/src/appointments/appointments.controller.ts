import { Body, Controller, Post } from '@nestjs/common';
import { AppointmentDto } from './appointment.dto';
import { AppointmentsService } from './appointments.service';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  create(@Body() appointment: AppointmentDto) {
    return this.appointmentsService.create(appointment);
  }
}
