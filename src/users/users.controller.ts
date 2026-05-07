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
  ApiConflictResponse,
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
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import type { Response } from 'express';
import { UserEntity } from './entities/user.entity';
import { UsersPageResponseDto } from './dto/users-page-response.dto';
import { AppointmentsPageResponseDto } from '../appointments/dto/appointments-page-response.dto';
import { AppointmentEntity } from '../appointments/entities/appointment.entity';
import { ReviewsPageResponseDto } from '../reviews/dto/reviews-page-response.dto';
import { ReviewEntity } from '../reviews/entities/review.entity';
import { PublicAccess } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('users')
@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  private setPaginationLinks(
    response: Response,
    basePath: string,
    page: number,
    limit: number,
    total: number,
  ) {
    const lastPage = Math.max(1, Math.ceil(total / limit));
    const links: string[] = [];
    if (page > 1)
      links.push(`<${basePath}?page=${page - 1}&limit=${limit}>; rel="prev"`);
    if (page < lastPage)
      links.push(`<${basePath}?page=${page + 1}&limit=${limit}>; rel="next"`);
    if (links.length > 0) response.setHeader('Link', links.join(', '));
  }

  @Post()
  @PublicAccess()
  @ApiOperation({ summary: 'Create user' })
  @ApiCreatedResponse({ type: UserEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiConflictResponse({ description: 'User already exists' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Get users list',
    description: 'Requires ADMIN role.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: UsersPageResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  async findAll(
    @Query() query: PaginationQueryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const [total, data] = await this.usersService.findPage(
      query.page,
      query.limit,
    );
    this.setPaginationLinks(
      response,
      '/api/users',
      query.page,
      query.limit,
      total,
    );
    return { data, page: query.page, limit: query.limit, total };
  }

  @Get(':id')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Get user by id' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: UserEntity })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }

  @Get(':id/appointments')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Get user appointments' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: AppointmentsPageResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error' })
  async findAppointments(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: PaginationQueryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const [total, data] = await this.usersService.findAppointments(
      id,
      query.page,
      query.limit,
    );
    this.setPaginationLinks(
      response,
      `/api/users/${id}/appointments`,
      query.page,
      query.limit,
      total,
    );
    return { data, page: query.page, limit: query.limit, total };
  }

  @Get(':id/appointments/:appointmentId')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Get user appointment by id' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiParam({ name: 'appointmentId', format: 'uuid' })
  @ApiOkResponse({ type: AppointmentEntity })
  @ApiNotFoundResponse({ description: 'Appointment not found' })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  async findAppointmentById(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('appointmentId', ParseUUIDPipe) appointmentId: string,
  ) {
    return this.usersService.findAppointmentById(id, appointmentId);
  }

  @Get(':id/reviews')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Get user reviews' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: ReviewsPageResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error' })
  async findReviews(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: PaginationQueryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const [total, data] = await this.usersService.findReviews(
      id,
      query.page,
      query.limit,
    );
    this.setPaginationLinks(
      response,
      `/api/users/${id}/reviews`,
      query.page,
      query.limit,
      total,
    );
    return { data, page: query.page, limit: query.limit, total };
  }

  @Get(':id/reviews/:reviewId')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Get user review by id' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiParam({ name: 'reviewId', format: 'uuid' })
  @ApiOkResponse({ type: ReviewEntity })
  @ApiNotFoundResponse({ description: 'Review not found' })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  async findReviewById(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
  ) {
    return this.usersService.findReviewById(id, reviewId);
  }

  @Patch(':id')
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Update user' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: UserEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiConflictResponse({ description: 'Email already in use' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({ summary: 'Delete user', description: 'Requires ADMIN role.' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: UserEntity })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }
}
