import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString, MinLength } from 'class-validator';

@InputType({ description: 'Поля специалиста для изменения' })
export class UpdateSpecialistInput {
  @Field(() => String, { nullable: true, description: 'Имя' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @Field(() => String, { nullable: true, description: 'Роль или должность' })
  @IsOptional()
  @IsString()
  role?: string;

  @Field(() => String, { nullable: true, description: 'Путь к фото' })
  @IsOptional()
  @IsString()
  photo?: string | null;

  @Field(() => String, { nullable: true, description: 'Опыт' })
  @IsOptional()
  @IsString()
  experience?: string;

  @Field(() => String, { nullable: true, description: 'Специализация' })
  @IsOptional()
  @IsString()
  specialization?: string;
}
