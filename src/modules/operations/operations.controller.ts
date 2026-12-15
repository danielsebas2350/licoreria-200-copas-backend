import { Body, Controller, Patch, Param, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { OperationsService } from './operations.service';

import {
  CreatePurchaseDto,
  CreateSaleDto,
  CreateAdjustmentDto,
} from './dto/operation.dto';

@ApiTags('Operaciones de inventario')
@ApiBearerAuth()
@Controller('operations')
export class OperationsController {
  constructor(private readonly service: OperationsService) {}

  @RequirePermissions('purchases.create')
  @Post('purchases')
  createPurchase(@Body() dto: CreatePurchaseDto, @Req() req: any) {
    return this.service.createPurchase(dto, String(req.user.id));
  }

  @RequirePermissions('sales.create')
  @Post('sales')
  createSale(@Body() dto: CreateSaleDto, @Req() req: any) {
    return this.service.createSale(dto, String(req.user.id));
  }

  @RequirePermissions('adjustments.create')
  @Post('adjustments')
  createAdjustment(@Body() dto: CreateAdjustmentDto, @Req() req: any) {
    return this.service.createAdjustment(dto, String(req.user.id));
  }

  @RequirePermissions('purchases.cancel')
  @Patch('purchases/:id/cancel')
  cancelPurchase(@Param('id') id: string, @Req() req: any) {
    return this.service.cancelPurchase(id, String(req.user.id));
  }

  @RequirePermissions('sales.cancel')
  @Patch('sales/:id/cancel')
  cancelSale(@Param('id') id: string, @Req() req: any) {
    return this.service.cancelSale(id, String(req.user.id));
  }

  @RequirePermissions('adjustments.cancel')
  @Patch('adjustments/:id/cancel')
  cancelAdjustment(@Param('id') id: string, @Req() req: any) {
    return this.service.cancelAdjustment(id, String(req.user.id));
  }
}
