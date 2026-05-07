import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ServicesService } from '../../services/services.service';
import { Service, ServicesPage } from '../types/catalog.types';
import { CreateServiceInput } from '../inputs/create-service.input';
import { UpdateServiceInput } from '../inputs/update-service.input';
import { PaginationArgs } from '../inputs/pagination.args';
import { normalizePagination } from '../pagination.util';

@Resolver(() => Service)
export class ServicesResolver {
  constructor(private readonly servicesService: ServicesService) {}

  @Query(() => Service, { description: 'Получить услугу по id' })
  async service(@Args('id', { type: () => ID }) id: string) {
    return this.servicesService.findOne(id);
  }

  @Query(() => ServicesPage, { description: 'Список услуг с пагинацией' })
  async services(@Args() pagination: PaginationArgs) {
    const { page, limit } = normalizePagination(
      pagination.page,
      pagination.limit,
    );
    const { total, data } = await this.servicesService.findPage(page, limit);
    return { items: data, page, limit, total };
  }

  @Mutation(() => Service, { description: 'Создать услугу' })
  async createService(
    @Args('input', { type: () => CreateServiceInput })
    input: CreateServiceInput,
  ) {
    return this.servicesService.create(input);
  }

  @Mutation(() => Service, { description: 'Обновить услугу' })
  async updateService(
    @Args('id', { type: () => ID }) id: string,
    @Args('input', { type: () => UpdateServiceInput })
    input: UpdateServiceInput,
  ) {
    return this.servicesService.update(id, {
      ...input,
      description: input.description ?? undefined,
      icon: input.icon ?? undefined,
    });
  }

  @Mutation(() => Service, { description: 'Удалить услугу' })
  async removeService(@Args('id', { type: () => ID }) id: string) {
    return this.servicesService.remove(id);
  }
}
