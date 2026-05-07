import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: 'Специалист консультационного центра' })
export class Specialist {
  @Field(() => ID, { description: 'Уникальный идентификатор' })
  id: string;

  @Field(() => String, { description: 'ФИО или имя специалиста' })
  name: string;

  @Field(() => String, {
    description: 'Должность или роль (например, психолог)',
  })
  role: string;

  @Field(() => String, {
    nullable: true,
    description: 'Путь или URL фотографии',
  })
  photo?: string | null;

  @Field(() => String, { description: 'Опыт работы (текст для отображения)' })
  experience: string;

  @Field(() => String, { description: 'Специализация' })
  specialization: string;
}

@ObjectType({ description: 'Страница списка специалистов' })
export class SpecialistsPage {
  @Field(() => [Specialist], { description: 'Специалисты на текущей странице' })
  items: Specialist[];

  @Field(() => Int, { description: 'Номер страницы' })
  page: number;

  @Field(() => Int, { description: 'Размер страницы' })
  limit: number;

  @Field(() => Int, { description: 'Общее число специалистов' })
  total: number;
}

@ObjectType({ description: 'Услуга центра' })
export class Service {
  @Field(() => ID, { description: 'Уникальный идентификатор' })
  id: string;

  @Field(() => String, { description: 'Название услуги' })
  title: string;

  @Field(() => String, { nullable: true, description: 'Краткое описание' })
  description?: string | null;

  @Field(() => String, {
    nullable: true,
    description: 'Эмодзи или иконка для витрины',
  })
  icon?: string | null;

  @Field(() => Int, { description: 'Длительность в минутах' })
  durationMin: number;

  @Field(() => Float, { description: 'Стоимость в условных единицах' })
  price: number;
}

@ObjectType({ description: 'Страница списка услуг' })
export class ServicesPage {
  @Field(() => [Service], { description: 'Услуги на текущей странице' })
  items: Service[];

  @Field(() => Int, { description: 'Номер страницы' })
  page: number;

  @Field(() => Int, { description: 'Размер страницы' })
  limit: number;

  @Field(() => Int, { description: 'Общее число услуг' })
  total: number;
}
