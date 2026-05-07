import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { AppointmentEntity } from '../entities/appointment.entity';

export class AppointmentsPageResponseDto extends PageMetaDto {
  @ApiProperty({ type: () => [AppointmentEntity] })
  data: AppointmentEntity[];
}
