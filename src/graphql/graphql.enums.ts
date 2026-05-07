import { registerEnumType } from '@nestjs/graphql';
import { AppointmentStatus, UserRole } from '@prisma/client';

registerEnumType(UserRole, {
  name: 'UserRole',
  description: 'Роль пользователя: клиент или администратор',
});

registerEnumType(AppointmentStatus, {
  name: 'AppointmentStatus',
  description: 'Статус записи на приём',
});
