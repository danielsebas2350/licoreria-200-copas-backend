import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { SkipPermissions } from '../../common/decorators/skip-permissions.decorator';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(
      dto.correo,
      dto.password,
      dto.captchaToken,
    );
  }

  @SkipPermissions()
  @ApiBearerAuth()
  @Get('profile')
  profile(@Req() req: any) {
    return this.auth.obtenerPerfil(req.user.id);
  }
}