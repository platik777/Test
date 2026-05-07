import {
  Body,
  Header,
  Controller,
  Delete,
  ForbiddenException,
  Inject,
  Get,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { UserRole } from '@prisma/client';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { ReviewsPageResponseDto } from './dto/reviews-page-response.dto';
import { ReviewEntity } from './entities/review.entity';
import { StorageService } from '../storage/storage.service';
import { UserEntity } from '../users/entities/user.entity';
import { memoryStorage } from 'multer';
import { PublicAccess } from '../auth/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('reviews')
@Controller('api/reviews')
export class ReviewsApiController {
  constructor(
    private readonly reviewsService: ReviewsService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly storageService: StorageService,
  ) {}

  private setPaginationLinks(response: Response, page: number, limit: number, total: number) {
    const lastPage = Math.max(1, Math.ceil(total / limit));
    const links: string[] = [];
    if (page > 1) links.push(`</api/reviews?page=${page - 1}&limit=${limit}>; rel="prev"`);
    if (page < lastPage) links.push(`</api/reviews?page=${page + 1}&limit=${limit}>; rel="next"`);
    if (links.length > 0) response.setHeader('Link', links.join(', '));
  }

  /**
   * Проверяет, может ли текущий пользователь изменять/удалять отзыв.
   * ADMIN — может всё. CLIENT — только свои отзывы.
   */
  private assertOwnerOrAdmin(reviewUserId: string, currentUser: UserEntity) {
    if (currentUser.role === UserRole.ADMIN) return;
    if (reviewUserId !== currentUser.id) {
      throw new ForbiddenException('You can only modify your own reviews');
    }
  }

  @Post()
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Create review' })
  @ApiCreatedResponse({ type: ReviewEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  create(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewsService.create(createReviewDto);
  }

  @Get()
  @PublicAccess()
  @Header('Cache-Control', 'public, max-age=60, must-revalidate')
  @ApiOperation({ summary: 'Get reviews list' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: ReviewsPageResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const cacheKey = `reviews:page=${query.page}:limit=${query.limit}`;
    const cached = await this.cacheManager.get<{
      data: unknown[];
      page: number;
      limit: number;
      total: number;
    }>(cacheKey);

    if (cached) {
      this.setPaginationLinks(response, cached.page, cached.limit, cached.total);
      response.setHeader('X-Cache', 'HIT');
      return cached;
    }

    const [total, data] = await this.reviewsService.findPage(query.page, query.limit);
    this.setPaginationLinks(response, query.page, query.limit, total);
    const payload = { data, page: query.page, limit: query.limit, total };
    await this.cacheManager.set(cacheKey, payload, 5000);
    response.setHeader('X-Cache', 'MISS');
    return payload;
  }

  @Get(':id')
  @PublicAccess()
  @Header('Cache-Control', 'public, max-age=60, must-revalidate')
  @ApiOperation({ summary: 'Get review by id' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ReviewEntity })
  @ApiNotFoundResponse({ description: 'Review not found' })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Update review',
    description: 'Owner or ADMIN only.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ReviewEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiNotFoundResponse({ description: 'Review not found' })
  @ApiForbiddenResponse({ description: 'Forbidden. Owner or ADMIN only.' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @CurrentUser() currentUser: UserEntity,
  ) {
    const review = await this.reviewsService.findOne(id);
    this.assertOwnerOrAdmin(review.userId, currentUser);
    return this.reviewsService.update(id, updateReviewDto);
  }

  @Post(':id/image')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Upload review image',
    description: 'Owner or ADMIN only.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ReviewEntity })
  @ApiBadRequestResponse({ description: 'Invalid file' })
  @ApiNotFoundResponse({ description: 'Review not found' })
  @ApiForbiddenResponse({ description: 'Forbidden. Owner or ADMIN only.' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({ fileType: /image\/(jpeg|jpg|png|webp)/ })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          fileIsRequired: true,
        }),
    )
    file: Express.Multer.File,
    @CurrentUser() currentUser: UserEntity,
  ) {
    const review = await this.reviewsService.findOne(id);
    this.assertOwnerOrAdmin(review.userId, currentUser);
    const imageUrl = await this.storageService.uploadPublicFile(file, 'reviews');
    return this.reviewsService.update(id, { imageUrl });
  }

  @Delete(':id')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Delete review',
    description: 'Owner or ADMIN only.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ReviewEntity })
  @ApiNotFoundResponse({ description: 'Review not found' })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  @ApiForbiddenResponse({ description: 'Forbidden. Owner or ADMIN only.' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: UserEntity,
  ) {
    const review = await this.reviewsService.findOne(id);
    this.assertOwnerOrAdmin(review.userId, currentUser);
    return this.reviewsService.remove(id);
  }
}
