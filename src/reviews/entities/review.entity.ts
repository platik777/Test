import { ApiProperty } from '@nestjs/swagger';

export class ReviewEntity {
  @ApiProperty({ example: '26cf930f-4e17-4f1b-afad-6f52ce588f1a' })
  id: string;

  @ApiProperty({ example: '26cf930f-4e17-4f1b-afad-6f52ce588f1a' })
  userId: string;

  @ApiProperty({ example: 5 })
  rating: number;

  @ApiProperty({ required: false, nullable: true, example: 'Очень помогло' })
  text?: string | null;

  @ApiProperty({
    required: false,
    nullable: true,
    example: 'https://storage.yandexcloud.net/bucket/reviews/image.jpg',
  })
  imageUrl?: string | null;

  @ApiProperty({ example: '2026-03-30T10:00:00.000Z' })
  createdAt: Date;
}
