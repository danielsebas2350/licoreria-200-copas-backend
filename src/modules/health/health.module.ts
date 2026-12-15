import { Controller, Get, Module } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
@Controller('health') class HealthController { /** Verifica que el servicio HTTP esté activo. */ @Public() @Get() check() { return { status: 'ok', timestamp: new Date().toISOString() }; } }
@Module({ controllers: [HealthController] }) export class HealthModule {}
