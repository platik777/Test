import { ApiProperty } from '@nestjs/swagger';

export class UserEntity {
  @ApiProperty({
    description:
      'Идентификатор из ответа POST /api/users или списка GET /api/users. Значение ниже — только формат, в БД такой строки может не быть.',
    example: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
  })
  id: string;

  @ApiProperty({ example: 'maria@example.com' })
  email: string;

  @ApiProperty({ example: 'Мария' })
  name: string;

  @ApiProperty({ example: 'CLIENT' })
  role: string;

  @ApiProperty({ example: '2026-03-30T10:00:00.000Z' })
  createdAt: Date;
}
