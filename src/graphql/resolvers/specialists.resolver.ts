import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { SpecialistsService } from '../../specialists/specialists.service';
import { Specialist, SpecialistsPage } from '../types/catalog.types';
import { CreateSpecialistInput } from '../inputs/create-specialist.input';
import { UpdateSpecialistInput } from '../inputs/update-specialist.input';
import { PaginationArgs } from '../inputs/pagination.args';
import { normalizePagination } from '../pagination.util';

@Resolver(() => Specialist)
export class SpecialistsResolver {
  constructor(private readonly specialistsService: SpecialistsService) {}

  @Query(() => Specialist, { description: 'Получить специалиста по id' })
  async specialist(@Args('id', { type: () => ID }) id: string) {
    return this.specialistsService.findOne(id);
  }

  @Query(() => SpecialistsPage, {
    description: 'Список специалистов с пагинацией',
  })
  async specialists(@Args() pagination: PaginationArgs) {
    const { page, limit } = normalizePagination(
      pagination.page,
      pagination.limit,
    );
    const { total, data } = await this.specialistsService.findPage(page, limit);
    return { items: data, page, limit, total };
  }

  @Mutation(() => Specialist, { description: 'Добавить специалиста' })
  async createSpecialist(
    @Args('input', { type: () => CreateSpecialistInput })
    input: CreateSpecialistInput,
  ) {
    return this.specialistsService.create(input);
  }

  @Mutation(() => Specialist, { description: 'Обновить данные специалиста' })
  async updateSpecialist(
    @Args('id', { type: () => ID }) id: string,
    @Args('input', { type: () => UpdateSpecialistInput })
    input: UpdateSpecialistInput,
  ) {
    return this.specialistsService.update(id, {
      ...input,
      photo: input.photo ?? undefined,
    });
  }

  @Mutation(() => Specialist, { description: 'Удалить специалиста' })
  async removeSpecialist(@Args('id', { type: () => ID }) id: string) {
    return this.specialistsService.remove(id);
  }
}
