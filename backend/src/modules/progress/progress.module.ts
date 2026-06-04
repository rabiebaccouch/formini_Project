import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Candidat } from '../auth/entities/candidat.entity';
import { Certificate } from '../certificates/certificate.entity';
import { Cours } from '../catalogue/entities/cours.entity';
import { Lecon } from '../catalogue/entities/lecon.entity';
import { Evaluation } from '../evaluations/evaluation.entity';
import { QuizAttempt } from '../evaluations/quiz-attempt.entity';
import { NotificationsModule } from '../notifications/notifications.module';
import { InscriptionEntity } from './inscription.entity';
import { LessonProgressEntity } from './lesson-progress.entity';
import { ProgressController } from './progress.controller';
import { ProgressService } from './progress.service';

@Module({
  imports: [
    ConfigModule,
    JwtModule.register({}),
    NotificationsModule,
    TypeOrmModule.forFeature([Candidat, Cours, Lecon, Evaluation, QuizAttempt, Certificate, InscriptionEntity, LessonProgressEntity]),
  ],
  controllers: [ProgressController],
  providers: [ProgressService],
})
export class ProgressModule {}
