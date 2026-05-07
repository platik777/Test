import { Field, InputType, Int, Float } from '@nestjs/graphql';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

@InputType({ description: 'Данные для создания услуги' })
export class CreateServiceInput {
  @Field(() => String, { description: 'Название услуги' })
  @IsString()
  title: string;

  @Field(() => String, { nullable: true, description: 'Описание' })
  @IsOptional()
  @IsString()
  description?: string;

  @Field(() => String, { nullable: true, description: 'Иконка для витрины' })
  @IsOptional()
  @IsString()
  icon?: string;

  @Field(() => Int, { description: 'Длительность в минутах' })
  @IsNumber()
  @Min(1)
  durationMin: number;

  @Field(() => Float, { description: 'Цена' })
  @IsNumber()
  @Min(0)
  price: number;
}
