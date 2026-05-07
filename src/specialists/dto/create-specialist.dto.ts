import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateSpecialistDto {
  @ApiProperty({ example: 'Ирина Петрова' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: 'Психолог' })
  @IsString()
  role: string;

  @ApiPropertyOptional({ example: '/img/specialists/irina.jpg' })
  @IsOptional()
  @IsString()
  photo?: string;

  @ApiProperty({ example: '8 лет практики' })
  @IsString()
  experience: string;

  @ApiProperty({ example: 'Тревожные расстройства' })
  @IsString()
  specialization: string;
}
