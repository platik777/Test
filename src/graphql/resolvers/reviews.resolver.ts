import {
  Args,
  Context,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { ForbiddenException, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { ReviewsService } from '../../reviews/reviews.service';
import { UsersService } from '../../users/users.service';
import { Review, ReviewsPage, User } from '../types/domain.types';
import { CreateReviewInput } from '../inputs/create-review.input';
import { UpdateReviewInput } from '../inputs/update-review.input';
import { PaginationArgs } from '../inputs/pagination.args';
import { normalizePagination } from '../pagination.util';
import { AuthGuard } from '../../auth/auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

type ReviewRow = Prisma.ReviewGetPayload<{ include: { user: true } }>;
type GqlContext = { req: Record<string, unknown> };

@Resolver(() => Review)
export class ReviewsResolver {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly usersService: UsersService,
  ) {}

  @Query(() => Review, { description: 'Получить отзыв по id' })
  async review(@Args('id', { type: () => ID }) id: string) {
    return this.reviewsService.findOne(id);
  }

  @Query(() => ReviewsPage, { description: 'Список отзывов с пагинацией' })
  async reviews(@Args() pagination: PaginationArgs) {
    const { page, limit } = normalizePagination(
      pagination.page,
      pagination.limit,
    );
    const [total, rows] = await this.reviewsService.findPage(page, limit);
    return { items: rows, page, limit, total };
  }

  @Mutation(() => Review, { description: 'Создать отзыв' })
  async createReview(
    @Args('input', { type: () => CreateReviewInput }) input: CreateReviewInput,
  ) {
    return this.reviewsService.create({
      userName: input.userName,
      userEmail: input.userEmail,
      rating: input.rating,
      comment: input.comment,
    });
  }

  @Mutation(() => Review, {
    description: 'Изменить отзыв (владелец или ADMIN)',
  })
  @UseGuards(AuthGuard)
  async updateReview(
    @Args('id', { type: () => ID }) id: string,
    @Args('input', { type: () => UpdateReviewInput }) input: UpdateReviewInput,
    @Context() ctx: GqlContext,
  ) {
    const currentUser = ctx.req['user'] as
      | { id: string; role: UserRole }
      | undefined;
    const review = await this.reviewsService.findOne(id);

    if (
      currentUser?.role !== UserRole.ADMIN &&
      review.userId !== currentUser?.id
    ) {
      throw new ForbiddenException('You can only modify your own reviews');
    }

    return this.reviewsService.update(id, {
      rating: input.rating,
      comment: input.comment,
    });
  }

  @Mutation(() => Review, { description: 'Удалить отзыв (только ADMIN)' })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async removeReview(@Args('id', { type: () => ID }) id: string) {
    return this.reviewsService.remove(id);
  }

  @ResolveField(() => User, { description: 'Автор отзыва' })
  async user(@Parent() review: ReviewRow | Review) {
    const row = review as ReviewRow;
    if (row.user) return row.user;
    return this.usersService.findOne(review.userId);
  }
}
