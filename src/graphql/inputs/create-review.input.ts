import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEmail, IsInt, IsString, Max, Min, MinLength } from 'class-validator';

@InputType({ description: 'Данные для создания отзыва' })
export class CreateReviewInput {
  @Field(() => String, { description: 'Имя автора' })
  @IsString()
  @MinLength(2)
  userName: string;

  @Field(() => String, { description: 'Email автора' })
  @IsEmail()
  userEmail: string;

  @Field(() => Int, { description: 'Оценка от 1 до 5' })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @Field(() => String, { description: 'Текст отзыва' })
  @IsString()
  @MinLength(2)
  comment: string;
}
