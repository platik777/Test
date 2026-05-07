import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  create(createServiceDto: CreateServiceDto) {
    return this.prisma.service.create({
      data: {
        title: createServiceDto.title,
        description: createServiceDto.description,
        icon: createServiceDto.icon,
        durationMin: createServiceDto.durationMin,
        price: createServiceDto.price,
      },
    });
  }

  findAll() {
    return this.prisma.service.findMany({
      orderBy: { createdAt: 'asc' },
    });
  }

  async findPage(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [total, data] = await Promise.all([
      this.prisma.service.count(),
      this.prisma.service.findMany({
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit,
      }),
    ]);
    return { total, data };
  }

  async findOne(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    return service;
  }

  async update(id: string, updateServiceDto: UpdateServiceDto) {
    try {
      return await this.prisma.service.update({
        where: { id },
        data: {
          title: updateServiceDto.title,
          description: updateServiceDto.description,
          icon: updateServiceDto.icon,
          durationMin: updateServiceDto.durationMin,
          price: updateServiceDto.price,
        },
      });
    } catch {
      throw new NotFoundException('Service not found');
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.service.delete({ where: { id } });
    } catch {
      throw new NotFoundException('Service not found');
    }
  }
}
