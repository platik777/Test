import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSpecialistDto } from './dto/create-specialist.dto';
import { UpdateSpecialistDto } from './dto/update-specialist.dto';

@Injectable()
export class SpecialistsService {
  private specialists: Array<CreateSpecialistDto & { id: string }> = [];

  create(createSpecialistDto: CreateSpecialistDto) {
    const specialist = {
      id: `${Date.now()}-${Math.random()}`,
      ...createSpecialistDto,
    };
    this.specialists.push(specialist);
    return specialist;
  }

  async findAll() {
    return this.specialists;
  }

  findPage(page: number, limit: number) {
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
      total: this.specialists.length,
      data: this.specialists.slice(start, end),
    };
  }

  findOne(id: string) {
    const specialist = this.specialists.find((s) => s.id === id);
    if (!specialist) {
      throw new NotFoundException('Specialist not found');
    }
    return specialist;
  }

  update(id: string, updateSpecialistDto: UpdateSpecialistDto) {
    const index = this.specialists.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new NotFoundException('Specialist not found');
    }
    this.specialists[index] = {
      ...this.specialists[index],
      ...updateSpecialistDto,
    };
    return this.specialists[index];
  }

  remove(id: string) {
    const index = this.specialists.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new NotFoundException('Specialist not found');
    }
    const [removed] = this.specialists.splice(index, 1);
    return removed;
  }
}
