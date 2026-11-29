import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // helmet menambah security header (Content-Security-Policy, X-Frame-Options,
  // X-Content-Type-Options, Strict-Transport-Security, dan lain-lain) di setiap response
  app.use(helmet());

  // Frontend React berjalan di port 5173, hanya alamat itu yang diizinkan
  app.enableCors({ origin: 'http://localhost:5173' });

  // Semua endpoint API diawali /api, contoh: /api/barang
  app.setGlobalPrefix('api');

  // Validasi DTO berlaku untuk semua endpoint.
  // whitelist membuang field yang tidak ada di DTO, forbidNonWhitelisted menolaknya.
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
