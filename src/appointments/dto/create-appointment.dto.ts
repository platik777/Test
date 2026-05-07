import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class CreateAppointmentDto {
  @ApiPropertyOptional({ example: '26cf930f-4e17-4f1b-afad-6f52ce588f1a' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiProperty({ example: 'Мария Малецкая' })
  @IsString()
  @MinLength(2)
  clientName: string;

  @ApiPropertyOptional({ example: 'maria@example.com' })
  @IsOptional()
  @IsEmail()
  clientEmail?: string;

  @ApiProperty({ example: '+79991234567' })
  @IsPhoneNumber('RU')
  clientPhone: string;

  @ApiProperty({ example: 'Ирина Петрова' })
  @IsString()
  specialistName: string;

  @ApiProperty({ example: 'Индивидуальная консультация' })
  @IsString()
  serviceType: string;

  @ApiProperty({ example: 'Тревога и бессонница' })
  @IsString()
  @MinLength(2)
  problemText: string;

  @ApiProperty({ example: '2026-04-10T10:00:00.000Z' })
  @IsDateString()
  scheduledAt: string;
}
