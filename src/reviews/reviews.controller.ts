import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Render,
  Res,
  Sse,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import type { Response } from 'express';
import { map, Observable } from 'rxjs';

@Controller('reviews')
@ApiExcludeController()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  async create(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewsService.create(createReviewDto);
  }

  @Get()
  findAll() {
    return this.reviewsService.findAll();
  }

  @Get('page/list')
  @Render('reviews')
  async renderReviewsPage() {
    const reviews = await this.reviewsService.findAll();
    return { reviews };
  }

  @Get('add')
  @Render('review-add')
  getAddForm() {
    return {};
  }

  @Get(':id/edit')
  @Render('review-edit')
  async getEditForm(@Param('id') id: string) {
    const review = await this.reviewsService.findOne(id);
    return { review };
  }

  @Post('add')
  async createFromForm(
    @Body() createReviewDto: CreateReviewDto,
    @Res() res: Response,
  ) {
    await this.reviewsService.create(createReviewDto);
    return res.redirect('/reviews/page/list');
  }

  @Post(':id/edit')
  async updateFromForm(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @Res() res: Response,
  ) {
    await this.reviewsService.update(id, updateReviewDto);
    return res.redirect('/reviews/page/list');
  }

  @Post(':id/delete')
  async deleteFromForm(@Param('id') id: string, @Res() res: Response) {
    await this.reviewsService.remove(id);
    return res.redirect('/reviews/page/list');
  }

  @Sse('stream')
  streamReviews(): Observable<MessageEvent> {
    return this.reviewsService.events$.pipe(
      map((event) => ({
        data: JSON.stringify(event),
      })),
    ) as unknown as Observable<MessageEvent>;
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateReviewDto: UpdateReviewDto) {
    return this.reviewsService.update(id, updateReviewDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(id);
  }
}
