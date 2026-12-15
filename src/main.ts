import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
async function bootstrap() {
 const app = await NestFactory.create(AppModule);
 app.setGlobalPrefix(process.env.API_PREFIX || 'api');
 app.enableCors({ origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','), credentials: true });
 app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true, transformOptions: { enableImplicitConversion: true } }));
 const swagger = new DocumentBuilder().setTitle('Licorería 200 Copas API').setDescription('API de inventario, compras y ventas').setVersion('1.0.0').addBearerAuth().build();
 SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger));
 await app.listen(Number(process.env.PORT || 3000));
 console.log(`API: http://localhost:${process.env.PORT || 3000}/${process.env.API_PREFIX || 'api'}`);
}
void bootstrap();
