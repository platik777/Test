import {
  Controller,
  Get,
  Header,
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
import { SpecialistsService } from './specialists.service';
import { CreateSpecialistDto } from './dto/create-specialist.dto';
import { UpdateSpecialistDto } from './dto/update-specialist.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import type { Response } from 'express';
import { SpecialistEntity } from './entities/specialist.entity';
import { SpecialistsPageResponseDto } from './dto/specialists-page-response.dto';
import { PublicAccess } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('specialists')
@Controller('api/specialists')
export class SpecialistsController {
  constructor(private readonly specialistsService: SpecialistsService) {}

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
        `</api/specialists?page=${page - 1}&limit=${limit}>; rel="prev"`,
      );
    if (page < lastPage)
      links.push(
        `</api/specialists?page=${page + 1}&limit=${limit}>; rel="next"`,
      );
    if (links.length > 0) response.setHeader('Link', links.join(', '));
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Create specialist',
    description: 'Requires ADMIN role.',
  })
  @ApiCreatedResponse({ type: SpecialistEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  create(@Body() createSpecialistDto: CreateSpecialistDto) {
    return this.specialistsService.create(createSpecialistDto);
  }

  @Get()
  @PublicAccess()
  @Header('Cache-Control', 'public, max-age=60, must-revalidate')
  @ApiOperation({ summary: 'Get specialists list' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: SpecialistsPageResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error' })
  findAll(
    @Query() query: PaginationQueryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const pageData = this.specialistsService.findPage(query.page, query.limit);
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
  @Header('Cache-Control', 'public, max-age=60, must-revalidate')
  @ApiOperation({ summary: 'Get specialist by id' })
  @ApiOkResponse({ type: SpecialistEntity })
  @ApiNotFoundResponse({ description: 'Specialist not found' })
  findOne(@Param('id') id: string) {
    return this.specialistsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Update specialist',
    description: 'Requires ADMIN role.',
  })
  @ApiOkResponse({ type: SpecialistEntity })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiNotFoundResponse({ description: 'Specialist not found' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  update(
    @Param('id') id: string,
    @Body() updateSpecialistDto: UpdateSpecialistDto,
  ) {
    return this.specialistsService.update(id, updateSpecialistDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth('sAccessToken')
  @ApiOperation({
    summary: 'Delete specialist',
    description: 'Requires ADMIN role.',
  })
  @ApiOkResponse({ type: SpecialistEntity })
  @ApiNotFoundResponse({ description: 'Specialist not found' })
  @ApiForbiddenResponse({ description: 'Forbidden. Requires ADMIN role.' })
  remove(@Param('id') id: string) {
    return this.specialistsService.remove(id);
  }
}
