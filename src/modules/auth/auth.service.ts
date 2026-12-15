import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../../database/entities/usuario.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private users: Repository<Usuario>,
    private jwt: JwtService,
    private dataSource: DataSource,
    private configService: ConfigService,
  ) {}

  private async verificarCaptcha(captchaToken: string): Promise<void> {
    const secret = this.configService.get<string>(
      'TURNSTILE_SECRET_KEY',
    );

    if (!secret || !captchaToken) {
      throw new UnauthorizedException(
        'La verificación CAPTCHA es obligatoria.',
      );
    }

    try {
      const formData = new FormData();
      formData.append('secret', secret);
      formData.append('response', captchaToken);

      const response = await fetch(
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        {
          method: 'POST',
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error('Error al comunicarse con Cloudflare.');
      }

      const resultado = await response.json();

      if (resultado.success !== true) {
        throw new UnauthorizedException(
          'La verificación CAPTCHA no fue válida. Inténtalo nuevamente.',
        );
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException(
        'No se pudo verificar el CAPTCHA. Inténtalo nuevamente.',
      );
    }
  }

  async login(
    correo: string,
    password: string,
    captchaToken: string,
  ) {
    await this.verificarCaptcha(captchaToken);

    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.correo = :correo AND u.activo = true', { correo })
      .getOne();

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      correo: user.correo,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      user: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        correo: user.correo,
      },
    };
  }

  async obtenerPerfil(id: string) {
    const user = await this.users.findOne({
      where: {
        id,
        activo: true,
      },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        correo: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado o inactivo');
    }

    const roles = await this.dataSource.query(
      `SELECT DISTINCT
         r.id_rol AS id,
         r.nombre
       FROM usuario_rol ur
       INNER JOIN rol r ON r.id_rol = ur.id_rol
       WHERE ur.id_usuario = ?
         AND r.activo = 1
       ORDER BY r.nombre`,
      [id],
    );

    const permisos = await this.dataSource.query(
      `SELECT DISTINCT p.nombre
       FROM usuario_rol ur
       INNER JOIN rol r ON r.id_rol = ur.id_rol
       INNER JOIN rol_permiso rp ON rp.id_rol = r.id_rol
       INNER JOIN permiso p ON p.id_permiso = rp.id_permiso
       WHERE ur.id_usuario = ?
         AND r.activo = 1
       ORDER BY p.nombre`,
      [id],
    );

    return {
      ...user,
      roles,
      permisos: permisos.map(
        (permiso: { nombre: string }) => permiso.nombre,
      ),
    };
  }
}