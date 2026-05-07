import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ example: 'Мария' })
  @IsString()
  @MinLength(2)
  userName: string;

  @ApiProperty({ example: 'maria@example.com' })
  @IsEmail()
  userEmail: string;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: 'Очень помогло, рекомендую' })
  @IsString()
  @MinLength(2)
  comment: string;
}
