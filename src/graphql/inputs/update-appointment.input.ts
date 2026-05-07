import { Field, ID, InputType } from '@nestjs/graphql';
import {
  IsDateString,
  IsEmail,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

@InputType({ description: 'Поля записи на приём для изменения' })
export class UpdateAppointmentInput {
  @Field(() => ID, {
    nullable: true,
    description: 'Идентификатор пользователя',
  })
  @IsOptional()
  @IsUUID()
  userId?: string | null;

  @Field(() => String, { nullable: true, description: 'Имя клиента' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  clientName?: string;

  @Field(() => String, { nullable: true, description: 'Email клиента' })
  @IsOptional()
  @IsEmail()
  clientEmail?: string | null;

  @Field(() => String, { nullable: true, description: 'Телефон клиента' })
  @IsOptional()
  @IsPhoneNumber('RU')
  clientPhone?: string;

  @Field(() => String, { nullable: true, description: 'Имя специалиста' })
  @IsOptional()
  @IsString()
  specialistName?: string;

  @Field(() => String, {
    nullable: true,
    description: 'Тип или название услуги',
  })
  @IsOptional()
  @IsString()
  serviceType?: string;

  @Field(() => String, { nullable: true, description: 'Описание проблемы' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  problemText?: string;

  @Field(() => String, {
    nullable: true,
    description: 'Новая дата и время приёма (ISO 8601)',
  })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
