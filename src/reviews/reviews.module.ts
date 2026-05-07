import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ReviewsService } from './reviews.service';
import { ReviewsController } from './reviews.controller';
import { ReviewsApiController } from './reviews-api.controller';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [
    StorageModule,
    CacheModule.register({
      ttl: 5,
      max: 100,
    }),
  ],
  controllers: [ReviewsController, ReviewsApiController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
