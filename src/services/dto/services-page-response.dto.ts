import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { ServiceEntity } from '../entities/service.entity';

export class ServicesPageResponseDto extends PageMetaDto {
  @ApiProperty({ type: () => [ServiceEntity] })
  data: ServiceEntity[];
}
