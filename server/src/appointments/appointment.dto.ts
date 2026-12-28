import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const services = [
  'Hernia surgery',
  'Gallbladder care',
  'Laparoscopic surgery',
  'Bariatric surgery',
  'Proctology',
  'Other procedures',
  'General consultation',
];

export class AppointmentDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Matches(/^[0-9+()\-\s]{8,20}$/)
  phone!: string;

  @IsString()
  @IsIn(services)
  service!: string;

  @IsOptional()
  @IsDateString()
  preferredDate?: string;
}
