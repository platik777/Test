import { ApiProperty } from '@nestjs/swagger';

export class AppointmentEntity {
  @ApiProperty({ example: '26cf930f-4e17-4f1b-afad-6f52ce588f1a' })
  id: string;

  @ApiProperty({
    required: false,
    nullable: true,
    example: '26cf930f-4e17-4f1b-afad-6f52ce588f1a',
  })
  userId?: string | null;

  @ApiProperty({ example: 'Мария Малецкая' })
  clientName: string;

  @ApiProperty({
    required: false,
    nullable: true,
    example: 'maria@example.com',
  })
  clientEmail?: string | null;

  @ApiProperty({ example: '+79991234567' })
  clientPhone: string;

  @ApiProperty({ example: 'Ирина Петрова' })
  specialistName: string;

  @ApiProperty({ example: 'Индивидуальная консультация' })
  serviceType: string;

  @ApiProperty({ example: 'Тревога и бессонница' })
  problemText: string;

  @ApiProperty({ example: 'PENDING' })
  status: string;

  @ApiProperty({ example: '2026-04-10T10:00:00.000Z' })
  scheduledAt: Date;

  @ApiProperty({ example: '2026-03-30T10:00:00.000Z' })
  createdAt: Date;
}
