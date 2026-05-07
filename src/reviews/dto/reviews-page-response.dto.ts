import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { ReviewEntity } from '../entities/review.entity';

export class ReviewsPageResponseDto extends PageMetaDto {
  @ApiProperty({ type: () => [ReviewEntity] })
  data: ReviewEntity[];
}
