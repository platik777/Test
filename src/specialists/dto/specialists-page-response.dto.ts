import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { SpecialistEntity } from '../entities/specialist.entity';

export class SpecialistsPageResponseDto extends PageMetaDto {
  @ApiProperty({ type: () => [SpecialistEntity] })
  data: SpecialistEntity[];
}
