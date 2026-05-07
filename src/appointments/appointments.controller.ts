import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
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
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import type { Response } from 'express';
import { AppointmentEntity } from './entities/appointment.entity';
import { AppointmentsPageResponseDto } from './dto/appointments-page-response.dto';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('appointments')
@Controller('api/appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  private setPaginationLinks(
    response: Response,
    page: number,
    limit: number,
    total: number,
  ) {
    const lastPage = Math.max(1, Math.ceil(total / limit));
    const links: string[] = [];
    if (page > 1)
      links.push(
        `</api/appointments?page=${page - 1}&limit=${limit}>; rel="prev"`,
      );
    if (page < lastPage)
      links.push(
        `</api/appointments?page=${page + 1}&limit=${limit}>; rel="next"`,
      );
    if (links.length > 0) response.setHeader('Link', links.join(', '));
  }

  @Post()
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Create appointment' })
  @ApiCreatedResponse({ type: AppointmentEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentsService.create(createAppointmentDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Get appointments list',
    description: 'Requires ADMIN role.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: AppointmentsPageResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const [total, data] = await this.appointmentsService.findPage(
      query.page,
      query.limit,
    );
    this.setPaginationLinks(response, query.page, query.limit, total);
    return { data, page: query.page, limit: query.limit, total };
  }

  @Get(':id')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Get appointment by id' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: AppointmentEntity })
  @ApiNotFoundResponse({ description: 'Appointment not found' })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.appointmentsService.findOne(id);
  }

  @Patch(':id')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Update appointment' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: AppointmentEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiNotFoundResponse({ description: 'Appointment not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
  ) {
    return this.appointmentsService.update(id, updateAppointmentDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Delete appointment',
    description: 'Requires ADMIN role.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: AppointmentEntity })
  @ApiNotFoundResponse({ description: 'Appointment not found' })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.appointmentsService.remove(id);
  }
}
