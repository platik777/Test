import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString, MinLength } from 'class-validator';

@InputType({ description: 'Данные для создания карточки специалиста' })
export class CreateSpecialistInput {
  @Field(() => String, { description: 'Имя специалиста' })
  @IsString()
  @MinLength(2)
  name: string;

  @Field(() => String, { description: 'Роль или должность' })
  @IsString()
  role: string;

  @Field(() => String, { nullable: true, description: 'Путь к фото' })
  @IsOptional()
  @IsString()
  photo?: string;

  @Field(() => String, { description: 'Опыт работы' })
  @IsString()
  experience: string;

  @Field(() => String, { description: 'Специализация' })
  @IsString()
  specialization: string;
}
