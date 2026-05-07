import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, UserRole } from '@prisma/client';
import { Subject } from 'rxjs';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveUserForReview(createReviewDto: CreateReviewDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createReviewDto.userEmail },
    });

    if (existingUser) {
      return this.prisma.user.update({
        where: { id: existingUser.id },
        data: { name: createReviewDto.userName },
      });
    }

    try {
      return await this.prisma.user.create({
        data: {
          email: createReviewDto.userEmail,
          name: createReviewDto.userName,
          passwordHash: 'not-used',
          role: UserRole.CLIENT,
        },
      });
    } catch (error) {
      // Handle rare concurrent insert race by re-reading the just-created user.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const user = await this.prisma.user.findUnique({
          where: { email: createReviewDto.userEmail },
        });
        if (user) {
          return user;
        }
      }
      throw error;
    }
  }

  // Поток событий для SSE
  private readonly reviewEvents = new Subject<{
    type: string;
    payload: unknown;
  }>();

  get events$() {
    return this.reviewEvents.asObservable();
  }

  async create(createReviewDto: CreateReviewDto) {
    const user = await this.resolveUserForReview(createReviewDto);

    const review = await this.prisma.review.create({
      data: {
        userId: user.id,
        rating: createReviewDto.rating,
        text: createReviewDto.comment,
      },
    });

    this.reviewEvents.next({ type: 'created', payload: review });
    return review;
  }

  findAll() {
    return this.prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
      },
    });
  }

  findPage(page: number, limit: number) {
    const skip = (page - 1) * limit;
    return Promise.all([
      this.prisma.review.count(),
      this.prisma.review.findMany({
        orderBy: { createdAt: 'desc' },
        include: { user: true },
        skip,
        take: limit,
      }),
    ]);
  }

  async findOne(id: string) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });
    if (!review) {
      throw new NotFoundException('Review not found');
    }
    return review;
  }

  update(id: string, updateReviewDto: UpdateReviewDto) {
    const result = this.prisma.review.update({
      where: { id },
      data: {
        rating: updateReviewDto.rating,
        text: updateReviewDto.comment,
        imageUrl: updateReviewDto.imageUrl,
      },
    });
    result
      .then((review) =>
        this.reviewEvents.next({ type: 'updated', payload: review }),
      )
      .catch(() => {});
    return result;
  }

  remove(id: string) {
    const result = this.prisma.review.delete({
      where: { id },
    });
    result
      .then((review) =>
        this.reviewEvents.next({ type: 'deleted', payload: review }),
      )
      .catch(() => {});
    return result;
  }
}
