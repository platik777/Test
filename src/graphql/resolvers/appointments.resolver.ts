import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { AppointmentsService } from '../../appointments/appointments.service';
import { UsersService } from '../../users/users.service';
import { Appointment, AppointmentsPage, User } from '../types/domain.types';
import { CreateAppointmentInput } from '../inputs/create-appointment.input';
import { UpdateAppointmentInput } from '../inputs/update-appointment.input';
import { PaginationArgs } from '../inputs/pagination.args';
import { normalizePagination } from '../pagination.util';
import { Prisma } from '@prisma/client';

type AppointmentRow = Prisma.AppointmentGetPayload<{ include: { user: true } }>;

@Resolver(() => Appointment)
export class AppointmentsResolver {
  constructor(
    private readonly appointmentsService: AppointmentsService,
    private readonly usersService: UsersService,
  ) {}

  @Query(() => Appointment, { description: 'Получить запись на приём по id' })
  async appointment(@Args('id', { type: () => ID }) id: string) {
    return this.appointmentsService.findOne(id);
  }

  @Query(() => AppointmentsPage, { description: 'Список записей с пагинацией' })
  async appointments(@Args() pagination: PaginationArgs) {
    const { page, limit } = normalizePagination(
      pagination.page,
      pagination.limit,
    );
    const [total, rows] = await this.appointmentsService.findPage(page, limit);
    return { items: rows, page, limit, total };
  }

  @Mutation(() => Appointment, { description: 'Создать запись на приём' })
  async createAppointment(
    @Args('input', { type: () => CreateAppointmentInput })
    input: CreateAppointmentInput,
  ) {
    return this.appointmentsService.create(input);
  }

  @Mutation(() => Appointment, {
    description: 'Обновить поля записи (без смены статуса)',
  })
  async updateAppointment(
    @Args('id', { type: () => ID }) id: string,
    @Args('input', { type: () => UpdateAppointmentInput })
    input: UpdateAppointmentInput,
  ) {
    return this.appointmentsService.update(id, {
      userId: input.userId ?? undefined,
      clientName: input.clientName,
      clientEmail: input.clientEmail ?? undefined,
      clientPhone: input.clientPhone,
      specialistName: input.specialistName,
      serviceType: input.serviceType,
      problemText: input.problemText,
      scheduledAt: input.scheduledAt,
    });
  }

  @Mutation(() => Appointment, { description: 'Удалить запись' })
  async removeAppointment(@Args('id', { type: () => ID }) id: string) {
    return this.appointmentsService.remove(id);
  }

  @Mutation(() => Appointment, {
    description: 'Подтвердить запись (статус CONFIRMED)',
  })
  async confirmAppointment(@Args('id', { type: () => ID }) id: string) {
    return this.appointmentsService.confirmAppointment(id);
  }

  @Mutation(() => Appointment, {
    description: 'Отметить приём как завершённый',
  })
  async completeAppointment(@Args('id', { type: () => ID }) id: string) {
    return this.appointmentsService.completeAppointment(id);
  }

  @Mutation(() => Appointment, { description: 'Отменить запись' })
  async cancelAppointment(@Args('id', { type: () => ID }) id: string) {
    return this.appointmentsService.cancelAppointment(id);
  }

  @ResolveField(() => User, {
    nullable: true,
    description: 'Пользователь, если запись привязана к аккаунту',
  })
  async user(@Parent() appointment: AppointmentRow | Appointment) {
    const row = appointment as AppointmentRow;
    if (row.user) {
      return row.user;
    }
    if (!appointment.userId) {
      return null;
    }
    return this.usersService.findOneOrNull(appointment.userId);
  }
}
