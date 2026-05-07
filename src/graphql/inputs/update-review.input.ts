import { Field, InputType, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

@InputType({ description: 'Поля отзыва для изменения' })
export class UpdateReviewInput {
  @Field(() => Int, { nullable: true, description: 'Новая оценка 1–5' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @Field(() => String, { nullable: true, description: 'Новый текст отзыва' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  comment?: string;
}
