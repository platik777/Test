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

@InputType({ description: 'Данные для создания записи на приём' })
export class CreateAppointmentInput {
  @Field(() => ID, {
    nullable: true,
    description: 'Идентификатор пользователя, если запись привязана к аккаунту',
  })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @Field(() => String, { description: 'Имя клиента' })
  @IsString()
  @MinLength(2)
  clientName: string;

  @Field(() => String, { nullable: true, description: 'Email клиента' })
  @IsOptional()
  @IsEmail()
  clientEmail?: string;

  @Field(() => String, { description: 'Телефон клиента' })
  @IsPhoneNumber('RU')
  clientPhone: string;

  @Field(() => String, { description: 'Имя специалиста' })
  @IsString()
  specialistName: string;

  @Field(() => String, { description: 'Тип или название услуги' })
  @IsString()
  serviceType: string;

  @Field(() => String, { description: 'Описание проблемы или запроса' })
  @IsString()
  @MinLength(2)
  problemText: string;

  @Field(() => String, {
    description: 'Запланированные дата и время в формате ISO 8601',
  })
  @IsDateString()
  scheduledAt: string;
}
