import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

@InputType({ description: 'Поля пользователя для изменения' })
export class UpdateUserInput {
  @Field(() => String, {
    nullable: true,
    description: 'Новое отображаемое имя',
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @Field(() => String, { nullable: true, description: 'Новый email' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @Field(() => String, { nullable: true, description: 'Новый пароль' })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;
}
