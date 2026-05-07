import {
  Args,
  ID,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { UsersService } from '../../users/users.service';
import {
  AppointmentsPage,
  Review,
  ReviewsPage,
  User,
  UsersPage,
} from '../types/domain.types';
import { CreateUserInput } from '../inputs/create-user.input';
import { UpdateUserInput } from '../inputs/update-user.input';
import { PaginationArgs } from '../inputs/pagination.args';
import { normalizePagination } from '../pagination.util';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../auth/auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => User, { description: 'Получить пользователя по идентификатору' })
  async user(
    @Args('id', { type: () => ID, description: 'UUID пользователя' })
    id: string,
  ) {
    return this.usersService.findOne(id);
  }

  @Query(() => UsersPage, { description: 'Список пользователей с пагинацией' })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async users(@Args() pagination: PaginationArgs) {
    const { page, limit } = normalizePagination(
      pagination.page,
      pagination.limit,
    );
    const [total, items] = await this.usersService.findPage(page, limit);
    return { items, page, limit, total };
  }

  @Mutation(() => User, {
    description: 'Регистрация нового пользователя (клиент)',
  })
  async registerUser(
    @Args('input', { type: () => CreateUserInput }) input: CreateUserInput,
  ) {
    return this.usersService.create(input);
  }

  @Mutation(() => User, { description: 'Обновить данные пользователя' })
  async updateUser(
    @Args('id', { type: () => ID }) id: string,
    @Args('input', { type: () => UpdateUserInput }) input: UpdateUserInput,
  ) {
    return this.usersService.update(id, {
      name: input.name,
      email: input.email,
      password: input.password,
    });
  }

  @Mutation(() => User, { description: 'Удалить пользователя' })
  async removeUser(@Args('id', { type: () => ID }) id: string) {
    return this.usersService.remove(id);
  }

  @ResolveField(() => AppointmentsPage, { description: 'Записи пользователя' })
  async appointments(
    @Parent() user: User,
    @Args('page', { type: () => Int, nullable: true, defaultValue: 1 })
    page: number,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 })
    limit: number,
  ) {
    const p = normalizePagination(page, limit);
    const [total, rows] = await this.usersService.findAppointments(
      user.id,
      p.page,
      p.limit,
    );
    return { items: rows, page: p.page, limit: p.limit, total };
  }

  @ResolveField(() => ReviewsPage, { description: 'Отзывы пользователя' })
  async reviews(
    @Parent() user: User,
    @Args('page', { type: () => Int, nullable: true, defaultValue: 1 })
    page: number,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 })
    limit: number,
  ) {
    const p = normalizePagination(page, limit);
    const [total, rows] = await this.usersService.findReviews(
      user.id,
      p.page,
      p.limit,
    );
    return {
      items: rows as unknown as Review[],
      page: p.page,
      limit: p.limit,
      total,
    };
  }
}
