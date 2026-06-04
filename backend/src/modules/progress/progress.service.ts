import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { Candidat } from '../auth/entities/candidat.entity';
import { Certificate } from '../certificates/certificate.entity';
import { Cours } from '../catalogue/entities/cours.entity';
import { Lecon } from '../catalogue/entities/lecon.entity';
import { Evaluation } from '../evaluations/evaluation.entity';
import { QuizAttempt } from '../evaluations/quiz-attempt.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { InscriptionEntity } from './inscription.entity';
import { LessonProgressEntity } from './lesson-progress.entity';

@Injectable()
export class ProgressService {
  constructor(
    @InjectRepository(Candidat) private readonly candidates: Repository<Candidat>,
    @InjectRepository(Cours) private readonly courses: Repository<Cours>,
    @InjectRepository(Lecon) private readonly lessons: Repository<Lecon>,
    @InjectRepository(Evaluation) private readonly evaluations: Repository<Evaluation>,
    @InjectRepository(QuizAttempt) private readonly attempts: Repository<QuizAttempt>,
    @InjectRepository(Certificate) private readonly certificates: Repository<Certificate>,
    @InjectRepository(InscriptionEntity) private readonly inscriptions: Repository<InscriptionEntity>,
    @InjectRepository(LessonProgressEntity) private readonly progress: Repository<LessonProgressEntity>,
    private readonly notifications: NotificationsService,
  ) {}

  async markLesson(userId: string, coursId: string, leconId: string, dto: { completed?: boolean; watchSeconds?: number }) {
    const candidate = await this.candidate(userId);
    const lesson = await this.lessons.findOne({ where: { id: leconId, coursId } });
    if (!lesson) throw new NotFoundException('Lesson not found in this course.');
    await this.ensureEnrollment(candidate.id, coursId);
    const existing = await this.progress.findOne({ where: { candidatId: candidate.id, coursId, leconId } });
    const row = existing || this.progress.create({ candidatId: candidate.id, coursId, leconId });
    row.completed = dto.completed ?? true;
    row.watchSeconds = Math.max(row.watchSeconds || 0, Number(dto.watchSeconds || 0));
    await this.progress.save(row);
    return this.refreshEnrollment(candidate.id, coursId);
  }

  async finalize(userId: string, coursId: string) {
    const candidate = await this.candidate(userId);
    const enrollment = await this.refreshEnrollment(candidate.id, coursId);
    const quiz = await this.bestPassedQuiz(candidate.id, coursId);
    if (enrollment.progression < 100) throw new BadRequestException('Complete all lessons before requesting a certificate.');
    if (!quiz) throw new BadRequestException('Pass the course quiz before requesting a certificate.');

    const inscription = await this.ensureEnrollment(candidate.id, coursId);
    inscription.statut = 'COMPLETE';
    inscription.certificatDisponible = true;
    inscription.scoreGlobal = Number(quiz.score).toFixed(2);
    inscription.dateFin = new Date();
    await this.inscriptions.save(inscription);

    let certificate = await this.certificates.findOne({ where: { inscriptionId: inscription.id } });
    if (!certificate) {
      certificate = await this.certificates.save(this.certificates.create({
        inscriptionId: inscription.id,
        candidatId: candidate.id,
        coursId,
        codeVerification: this.certificateCode(),
        scoreObtenu: Number(quiz.score).toFixed(2),
        valide: true,
      }));
      await this.notifications.createForUser({
        utilisateurId: userId,
        type: 'CERTIFICAT',
        titre: 'Certificate ready',
        message: 'Your course certificate has been generated.',
        lien: 'certificats',
      });
    }
    return { enrollment: inscription, certificate };
  }

  private async refreshEnrollment(candidatId: string, coursId: string) {
    const inscription = await this.ensureEnrollment(candidatId, coursId);
    const totalLessons = await this.lessons.count({ where: { coursId } });
    const completed = await this.progress.count({ where: { candidatId, coursId, completed: true } });
    const progression = totalLessons ? Math.round((completed / totalLessons) * 10000) / 100 : 0;
    inscription.progression = progression.toFixed(2);
    if (progression < 100 && inscription.statut === 'COMPLETE') inscription.statut = 'ACTIF';
    await this.inscriptions.save(inscription);
    return { ...inscription, progression, completedLessons: completed, totalLessons };
  }

  private async ensureEnrollment(candidatId: string, coursId: string) {
    const course = await this.courses.findOne({ where: { id: coursId } });
    if (!course) throw new NotFoundException('Course not found.');
    let inscription = await this.inscriptions.findOne({ where: { candidatId, coursId } });
    if (!inscription) {
      inscription = await this.inscriptions.save(this.inscriptions.create({ candidatId, coursId, progression: '0.00', statut: 'ACTIF' }));
    }
    return inscription;
  }

  private async bestPassedQuiz(candidatId: string, coursId: string) {
    const evaluations = await this.evaluations.find({ where: { coursId } });
    const ids = evaluations.map((evaluation) => evaluation.id);
    if (!ids.length) return null;
    const attempts = await this.attempts.createQueryBuilder('attempt')
      .where('attempt.candidatId = :candidatId', { candidatId })
      .andWhere('attempt.evaluationId IN (:...ids)', { ids })
      .andWhere('attempt.passed = :passed', { passed: true })
      .orderBy('attempt.score', 'DESC')
      .getMany();
    return attempts[0] || null;
  }

  private async candidate(userId: string) {
    const candidate = await this.candidates.findOne({ where: { utilisateurId: userId } });
    if (!candidate) throw new BadRequestException('Candidate profile not found.');
    return candidate;
  }

  private certificateCode(): string {
    return `FORM-${new Date().getFullYear()}-${randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
  }
}
