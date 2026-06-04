import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Administrateur } from './entities/administrateur.entity';
import { Candidat } from './entities/candidat.entity';
import { Formateur } from './entities/formateur.entity';
import { Utilisateur } from './entities/utilisateur.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';

@Module({
  imports: [
    ActivityLogsModule,
    TypeOrmModule.forFeature([Utilisateur, Candidat, Formateur, Administrateur]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        secret: cfg.get<string>('JWT_SECRET') || 'change-this-secret',
        signOptions: { expiresIn: cfg.get<string>('JWT_EXPIRES_IN') || '15m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
