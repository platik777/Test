import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServicesService {
  private services: Array<CreateServiceDto & { id: string }> = [];

  create(createServiceDto: CreateServiceDto) {
    const service = {
      id: `${Date.now()}-${Math.random()}`,
      ...createServiceDto,
    };
    this.services.push(service);
    return service;
  }

  findAll() {
    return this.services;
  }

  findPage(page: number, limit: number) {
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
      total: this.services.length,
      data: this.services.slice(start, end),
    };
  }

  findOne(id: string) {
    const service = this.services.find((s) => s.id === id);
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    return service;
  }

  update(id: string, updateServiceDto: UpdateServiceDto) {
    const index = this.services.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new NotFoundException('Service not found');
    }
    this.services[index] = { ...this.services[index], ...updateServiceDto };
    return this.services[index];
  }

  remove(id: string) {
    const index = this.services.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new NotFoundException('Service not found');
    }
    const [removed] = this.services.splice(index, 1);
    return removed;
  }
}
