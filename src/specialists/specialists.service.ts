import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSpecialistDto } from './dto/create-specialist.dto';
import { UpdateSpecialistDto } from './dto/update-specialist.dto';

@Injectable()
export class SpecialistsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createSpecialistDto: CreateSpecialistDto) {
    return this.prisma.specialist.create({
      data: {
        name: createSpecialistDto.name,
        role: createSpecialistDto.role,
        photo: createSpecialistDto.photo,
        experience: createSpecialistDto.experience,
        specialization: createSpecialistDto.specialization,
      },
    });
  }

  findAll() {
    return this.prisma.specialist.findMany({
      orderBy: { createdAt: 'asc' },
    });
  }

  async findPage(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [total, data] = await Promise.all([
      this.prisma.specialist.count(),
      this.prisma.specialist.findMany({
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit,
      }),
    ]);
    return { total, data };
  }

  async findOne(id: string) {
    const specialist = await this.prisma.specialist.findUnique({
      where: { id },
    });
    if (!specialist) {
      throw new NotFoundException('Specialist not found');
    }
    return specialist;
  }

  async update(id: string, updateSpecialistDto: UpdateSpecialistDto) {
    try {
      return await this.prisma.specialist.update({
        where: { id },
        data: {
          name: updateSpecialistDto.name,
          role: updateSpecialistDto.role,
          photo: updateSpecialistDto.photo,
          experience: updateSpecialistDto.experience,
          specialization: updateSpecialistDto.specialization,
        },
      });
    } catch {
      throw new NotFoundException('Specialist not found');
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.specialist.delete({ where: { id } });
    } catch {
      throw new NotFoundException('Specialist not found');
    }
  }
}
