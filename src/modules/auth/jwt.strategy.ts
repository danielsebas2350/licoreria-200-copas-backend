import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
@Injectable() export class JwtStrategy extends PassportStrategy(Strategy) { constructor(c: ConfigService) { super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), ignoreExpiration: false, secretOrKey: c.get<string>('JWT_SECRET') }); } async validate(payload: { sub: number; correo: string }) { if (!payload?.sub) throw new UnauthorizedException('Token inválido'); return { id: payload.sub, correo: payload.correo }; } }
