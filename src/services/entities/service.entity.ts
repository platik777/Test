import { ApiProperty } from '@nestjs/swagger';

export class ServiceEntity {
  @ApiProperty({ example: '1700000000000-0.12' })
  id: string;

  @ApiProperty({ example: 'Индивидуальная консультация' })
  title: string;

  @ApiProperty({ required: false, example: 'Разбор жизненной ситуации' })
  description?: string;

  @ApiProperty({ required: false, example: '💬' })
  icon?: string;

  @ApiProperty({ example: 50 })
  durationMin: number;

  @ApiProperty({ example: 3500 })
  price: number;
}
