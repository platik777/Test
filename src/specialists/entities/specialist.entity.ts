import { ApiProperty } from '@nestjs/swagger';

export class SpecialistEntity {
  @ApiProperty({ example: '1700000000000-0.45' })
  id: string;

  @ApiProperty({ example: 'Ирина Петрова' })
  name: string;

  @ApiProperty({ example: 'Психолог' })
  role: string;

  @ApiProperty({ required: false, example: '/img/specialists/irina.jpg' })
  photo?: string;

  @ApiProperty({ example: '8 лет практики' })
  experience: string;

  @ApiProperty({ example: 'Тревожные расстройства' })
  specialization: string;
}
