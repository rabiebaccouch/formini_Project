import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { CatalogueModule } from './modules/catalogue/catalogue.module';
import { MessagesModule } from './modules/messages/messages.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { EvaluationsModule } from './modules/evaluations/evaluations.module';
import { CertificatesModule } from './modules/certificates/certificates.module';
import { UploadModule } from './modules/upload/upload.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ActivityLogsModule } from './modules/activity-logs/activity-logs.module';
import { ProgressModule } from './modules/progress/progress.module';
import { SupportModule } from './modules/support/support.module';
import { TestRunnerModule } from './modules/test-runner/test-runner.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.local', '.env'] }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        type: 'mysql',
        host:     cfg.get('DB_HOST') || 'localhost',
        port:     parseInt(cfg.get('DB_PORT') || '3306'),
        username: cfg.get('DB_USERNAME') || 'root',
        password: cfg.get('DB_PASSWORD') || '',
        database: cfg.get('DB_NAME') || cfg.get('DB_DATABASE') || 'edunova_db',
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: cfg.get('DB_SYNCHRONIZE') === 'true',
        logging: false,
        charset: 'utf8mb4',
        retryAttempts: parseInt(cfg.get('DB_RETRY_ATTEMPTS') || '3'),
        retryDelay: parseInt(cfg.get('DB_RETRY_DELAY_MS') || '1000'),
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    AuthModule,
    CatalogueModule,
    MessagesModule,
    NotificationsModule,
    EvaluationsModule,
    CertificatesModule,
    UploadModule,
    PaymentsModule,
    ActivityLogsModule,
    ProgressModule,
    SupportModule,
    TestRunnerModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
