import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import type { Response } from 'express';
import { ServiceEntity } from './entities/service.entity';
import { ServicesPageResponseDto } from './dto/services-page-response.dto';
import { PublicAccess } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('services')
@Controller('api/services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  private setPaginationLinks(
    response: Response,
    page: number,
    limit: number,
    total: number,
  ) {
    const lastPage = Math.max(1, Math.ceil(total / limit));
    const links: string[] = [];
    if (page > 1)
      links.push(`</api/services?page=${page - 1}&limit=${limit}>; rel="prev"`);
    if (page < lastPage)
      links.push(`</api/services?page=${page + 1}&limit=${limit}>; rel="next"`);
    if (links.length > 0) response.setHeader('Link', links.join(', '));
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Create service',
    description: 'Requires ADMIN role.',
  })
  @ApiCreatedResponse({ type: ServiceEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  create(@Body() createServiceDto: CreateServiceDto) {
    return this.servicesService.create(createServiceDto);
  }

  @Get()
  @PublicAccess()
  @ApiOperation({ summary: 'Get services list' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: ServicesPageResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const pageData = await this.servicesService.findPage(
      query.page,
      query.limit,
    );
    this.setPaginationLinks(response, query.page, query.limit, pageData.total);
    return {
      data: pageData.data,
      page: query.page,
      limit: query.limit,
      total: pageData.total,
    };
  }

  @Get(':id')
  @PublicAccess()
  @ApiOperation({ summary: 'Get service by id' })
  @ApiOkResponse({ type: ServiceEntity })
  @ApiNotFoundResponse({ description: 'Service not found' })
  findOne(@Param('id') id: string) {
    return this.servicesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Update service',
    description: 'Requires ADMIN role.',
  })
  @ApiOkResponse({ type: ServiceEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  update(@Param('id') id: string, @Body() updateServiceDto: UpdateServiceDto) {
    return this.servicesService.update(id, updateServiceDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Delete service',
    description: 'Requires ADMIN role.',
  })
  @ApiOkResponse({ type: ServiceEntity })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  remove(@Param('id') id: string) {
    return this.servicesService.remove(id);
  }
}
