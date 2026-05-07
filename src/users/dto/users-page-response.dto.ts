import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { UserEntity } from '../entities/user.entity';

export class UsersPageResponseDto extends PageMetaDto {
  @ApiProperty({ type: () => [UserEntity] })
  data: UserEntity[];
}
