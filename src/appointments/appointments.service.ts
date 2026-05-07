import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AppointmentStatus } from '@prisma/client';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createAppointmentDto: CreateAppointmentDto) {
    return this.prisma.appointment.create({
      data: {
        userId: createAppointmentDto.userId,
        clientName: createAppointmentDto.clientName,
        clientEmail: createAppointmentDto.clientEmail,
        clientPhone: createAppointmentDto.clientPhone,
        specialistName: createAppointmentDto.specialistName,
        serviceType: createAppointmentDto.serviceType,
        problemText: createAppointmentDto.problemText,
        scheduledAt: new Date(createAppointmentDto.scheduledAt),
        status: AppointmentStatus.PENDING,
      },
    });
  }

  findAll() {
    return this.prisma.appointment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
      },
    });
  }

  findPage(page: number, limit: number) {
    const skip = (page - 1) * limit;
    return Promise.all([
      this.prisma.appointment.count(),
      this.prisma.appointment.findMany({
        orderBy: { createdAt: 'desc' },
        include: { user: true },
        skip,
        take: limit,
      }),
    ]);
  }

  async findOne(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }
    return appointment;
  }

  update(id: string, updateAppointmentDto: UpdateAppointmentDto) {
    return this.prisma.appointment.update({
      where: { id },
      data: {
        userId: updateAppointmentDto.userId,
        clientName: updateAppointmentDto.clientName,
        clientEmail: updateAppointmentDto.clientEmail,
        clientPhone: updateAppointmentDto.clientPhone,
        specialistName: updateAppointmentDto.specialistName,
        serviceType: updateAppointmentDto.serviceType,
        problemText: updateAppointmentDto.problemText,
        scheduledAt: updateAppointmentDto.scheduledAt
          ? new Date(updateAppointmentDto.scheduledAt)
          : undefined,
      },
    });
  }

  confirmAppointment(id: string) {
    return this.setAppointmentStatus(id, AppointmentStatus.CONFIRMED);
  }

  completeAppointment(id: string) {
    return this.setAppointmentStatus(id, AppointmentStatus.COMPLETED);
  }

  cancelAppointment(id: string) {
    return this.setAppointmentStatus(id, AppointmentStatus.CANCELLED);
  }

  remove(id: string) {
    return this.prisma.appointment.delete({
      where: { id },
    });
  }

  private async setAppointmentStatus(id: string, status: AppointmentStatus) {
    await this.findOne(id);
    return this.prisma.appointment.update({
      where: { id },
      data: { status },
      include: { user: true },
    });
  }
}
