import {
  Field,
  GraphQLISODateTime,
  ID,
  Int,
  ObjectType,
} from '@nestjs/graphql';
import { AppointmentStatus, UserRole } from '@prisma/client';

@ObjectType({ description: 'Пользователь системы (клиент или администратор)' })
export class User {
  @Field(() => ID, { description: 'Уникальный идентификатор пользователя' })
  id: string;

  @Field(() => String, { description: 'Адрес электронной почты' })
  email: string;

  @Field(() => String, { description: 'Отображаемое имя' })
  name: string;

  @Field(() => UserRole, { description: 'Роль в системе' })
  role: UserRole;

  @Field(() => GraphQLISODateTime, { description: 'Дата и время регистрации' })
  createdAt: Date;

  @Field(() => AppointmentsPage, {
    description: 'Записи на приём, оформленные пользователем (с пагинацией)',
    complexity: 8,
  })
  appointments: object;

  @Field(() => ReviewsPage, {
    description: 'Отзывы, оставленные пользователем (с пагинацией)',
    complexity: 8,
  })
  reviews: object;
}

@ObjectType({ description: 'Отзыв о работе специалиста' })
export class Review {
  @Field(() => ID, { description: 'Уникальный идентификатор отзыва' })
  id: string;

  @Field(() => ID, { description: 'Идентификатор автора отзыва' })
  userId: string;

  @Field(() => Int, { description: 'Оценка от 1 до 5' })
  rating: number;

  @Field(() => String, { nullable: true, description: 'Текст отзыва' })
  text?: string | null;

  @Field(() => GraphQLISODateTime, { description: 'Дата создания отзыва' })
  createdAt: Date;

  @Field(() => User, { description: 'Автор отзыва', complexity: 3 })
  user: User;
}

@ObjectType({ description: 'Страница списка отзывов' })
export class ReviewsPage {
  @Field(() => [Review], { description: 'Отзывы на текущей странице' })
  items: Review[];

  @Field(() => Int, { description: 'Номер страницы' })
  page: number;

  @Field(() => Int, { description: 'Размер страницы' })
  limit: number;

  @Field(() => Int, { description: 'Общее число отзывов' })
  total: number;
}

@ObjectType({ description: 'Запись на приём к специалисту' })
export class Appointment {
  @Field(() => ID, { description: 'Уникальный идентификатор записи' })
  id: string;

  @Field(() => ID, {
    nullable: true,
    description: 'Идентификатор связанного пользователя, если есть',
  })
  userId?: string | null;

  @Field(() => String, { description: 'Имя клиента' })
  clientName: string;

  @Field(() => String, { nullable: true, description: 'Email клиента' })
  clientEmail?: string | null;

  @Field(() => String, { description: 'Телефон клиента' })
  clientPhone: string;

  @Field(() => String, { description: 'Имя специалиста' })
  specialistName: string;

  @Field(() => String, { description: 'Тип или название услуги' })
  serviceType: string;

  @Field(() => String, { description: 'Описание проблемы или запроса' })
  problemText: string;

  @Field(() => GraphQLISODateTime, {
    description: 'Запланированная дата и время приёма',
  })
  scheduledAt: Date;

  @Field(() => AppointmentStatus, { description: 'Текущий статус записи' })
  status: AppointmentStatus;

  @Field(() => GraphQLISODateTime, { description: 'Дата создания записи' })
  createdAt: Date;

  @Field(() => User, {
    nullable: true,
    description: 'Пользователь-владелец записи',
    complexity: 3,
  })
  user?: User | null;
}

@ObjectType({ description: 'Страница списка записей на приём' })
export class AppointmentsPage {
  @Field(() => [Appointment], { description: 'Записи на текущей странице' })
  items: Appointment[];

  @Field(() => Int, { description: 'Номер страницы' })
  page: number;

  @Field(() => Int, { description: 'Размер страницы' })
  limit: number;

  @Field(() => Int, { description: 'Общее число записей' })
  total: number;
}

@ObjectType({ description: 'Страница списка пользователей' })
export class UsersPage {
  @Field(() => [User], { description: 'Пользователи на текущей странице' })
  items: User[];

  @Field(() => Int, { description: 'Номер страницы' })
  page: number;

  @Field(() => Int, { description: 'Размер страницы' })
  limit: number;

  @Field(() => Int, { description: 'Общее число пользователей' })
  total: number;
}
