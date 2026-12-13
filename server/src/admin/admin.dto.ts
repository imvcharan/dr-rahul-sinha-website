import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsObject,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}

export class CreateAdminDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @IsString()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,128}$/)
  password!: string;

  @IsIn(['superadmin', 'admin'])
  role!: 'superadmin' | 'admin';
}

export class UpdateAdminDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsIn(['superadmin', 'admin'])
  role?: 'superadmin' | 'admin';

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAppointmentDto {
  @IsOptional()
  @IsIn(['new', 'confirmed', 'contacted', 'completed', 'cancelled'])
  status?: 'new' | 'confirmed' | 'contacted' | 'completed' | 'cancelled';

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(1000)
  adminNotes?: string;

  @IsOptional()
  @IsUUID()
  assignedTo?: string;
}

export class UpsertSeoDto {
  @Matches(/^\/(?:[a-z0-9-]+\/)*$/)
  route!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(70)
  title!: string;

  @IsString()
  @MinLength(50)
  @MaxLength(170)
  description!: string;

  @IsString()
  @MaxLength(500)
  keywords!: string;

  @Matches(/^\/[^\\s]+$/)
  ogImage!: string;

  @IsIn(['WebPage', 'ProfilePage', 'CollectionPage', 'MedicalProcedure'])
  schemaType!: 'WebPage' | 'ProfilePage' | 'CollectionPage' | 'MedicalProcedure';

  @IsBoolean()
  isIndexed!: boolean;
}

export class UpsertContentDto {
  @Matches(/^[a-z0-9._-]+$/)
  key!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(150)
  title!: string;

  @IsObject()
  content!: Record<string, unknown>;
}
