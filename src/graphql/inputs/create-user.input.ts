import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsString, MinLength } from 'class-validator';

@InputType({ description: 'Данные для регистрации пользователя' })
export class CreateUserInput {
  @Field(() => String, { description: 'Отображаемое имя' })
  @IsString()
  @MinLength(2)
  name: string;

  @Field(() => String, { description: 'Адрес электронной почты' })
  @IsEmail()
  email: string;

  @Field(() => String, { description: 'Пароль' })
  @IsString()
  @MinLength(6)
  password: string;
}
