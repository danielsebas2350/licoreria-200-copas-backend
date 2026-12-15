import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'admin@200copas.com' })
  @IsEmail()
  correo: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({
    description: 'Token de verificación de Cloudflare Turnstile',
  })
  @IsString()
  @IsNotEmpty()
  captchaToken: string;
}