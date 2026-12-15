import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import { ManagementService } from './management.service';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Administración de las 18 tablas')
@ApiBearerAuth()
@Controller('management')
export class ManagementController {
  constructor(private readonly service: ManagementService) {}

  // Dashboard: acceso exclusivo mediante dashboard.read.
  @Get('dashboard')
  @RequirePermissions('dashboard.read')
  getDashboard(@Request() request: any) {
    return this.service.getDashboard(request.user.id);
  }

  @Get(':resource')
  @ApiParam({
    name: 'resource',
    description: 'Nombre del recurso, por ejemplo roles, users, categories o branches',
  })
  findAll(
    @Param('resource') resource: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findAll(
      resource,
      Number(page) || 1,
      Number(limit) || 20,
    );
  }

  @Get(':resource/:id')
  findOne(
    @Param('resource') resource: string,
    @Param('id') id: string,
  ) {
    return this.service.findOne(resource, id);
  }

  @Post(':resource')
  create(
    @Param('resource') resource: string,
    @Body() body: Record<string, any>,
  ) {
    return this.service.create(resource, body);
  }

  @Patch(':resource/:id')
  update(
    @Param('resource') resource: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return this.service.update(resource, id, body);
  }

  @Delete(':resource/:id')
  remove(
    @Param('resource') resource: string,
    @Param('id') id: string,
  ) {
    return this.service.remove(resource, id);
  }
}
