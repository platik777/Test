import { Field, InputType, Int, Float } from '@nestjs/graphql';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

@InputType({ description: 'Поля услуги для изменения' })
export class UpdateServiceInput {
  @Field(() => String, { nullable: true, description: 'Название' })
  @IsOptional()
  @IsString()
  title?: string;

  @Field(() => String, { nullable: true, description: 'Описание' })
  @IsOptional()
  @IsString()
  description?: string | null;

  @Field(() => String, { nullable: true, description: 'Иконка' })
  @IsOptional()
  @IsString()
  icon?: string | null;

  @Field(() => Int, { nullable: true, description: 'Длительность в минутах' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  durationMin?: number;

  @Field(() => Float, { nullable: true, description: 'Цена' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;
}
