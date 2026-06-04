import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import * as compression from 'compression';
import * as express from 'express';
import { mkdirSync } from 'fs';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: ['error','warn','log'] });
  const cfg = app.get(ConfigService);
  const port = cfg.get<number>('PORT') || 3000;

  app.use(helmet({
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));
  app.use(compression());
  mkdirSync(join(process.cwd(), 'uploads', 'images'), { recursive: true });
  mkdirSync(join(process.cwd(), 'uploads', 'messages'), { recursive: true });
  app.use('/uploads', express.static(join(process.cwd(), 'uploads'), {
    setHeaders: (res, filePath) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Accept-Ranges', 'bytes');
      if (filePath.toLowerCase().endsWith('.webm')) {
        res.setHeader('Content-Type', 'audio/webm');
      }
    },
  }));

  const configuredOrigins = (cfg.get('CORS_ORIGINS') || cfg.get('FRONTEND_URL') || 'http://localhost:4200')
    .split(',')
    .map((origin: string) => origin.trim())
    .filter(Boolean);
  const devLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/;

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || configuredOrigins.includes(origin) || (cfg.get('NODE_ENV') !== 'production' && devLocalOrigin.test(origin))) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked origin: ${origin}`));
    },
    methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type','Authorization'],
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: false,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));

  const swaggerCfg = new DocumentBuilder()
    .setTitle('Formini API')
    .setDescription('Formini E-Learning Platform REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth').addTag('Cours').addTag('Inscriptions')
    .addTag('Evaluations').addTag('Certificats').addTag('Admin')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerCfg);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  await app.listen(port);
  console.log(`\nFormini API: http://localhost:${port}/api/v1`);
  console.log(`Swagger UI:  http://localhost:${port}/api/docs\n`);
}
bootstrap();
