import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateServiceDto {
  @ApiProperty({ example: 'Индивидуальная консультация' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Разбор жизненной ситуации' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '💬' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ example: 50 })
  @IsNumber()
  @Min(1)
  durationMin: number;

  @ApiProperty({ example: 3500 })
  @IsNumber()
  @Min(0)
  price: number;
}
