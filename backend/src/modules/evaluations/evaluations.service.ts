import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Candidat } from '../auth/entities/candidat.entity';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { Evaluation } from './evaluation.entity';
import { QuizAttempt } from './quiz-attempt.entity';
import { QuizQuestion } from './quiz-question.entity';

@Injectable()
export class EvaluationsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Evaluation) private readonly evaluations: Repository<Evaluation>,
    @InjectRepository(QuizAttempt) private readonly attempts: Repository<QuizAttempt>,
  ) {}

  async listForCourse(coursId: string) {
    return this.evaluations.find({ where: { coursId, actif: true }, relations: { questions: true }, order: { createdAt: 'ASC' } });
  }

  async get(id: string) {
    const evaluation = await this.evaluations.findOne({ where: { id }, relations: { questions: true } });
    if (!evaluation) throw new NotFoundException('Evaluation not found.');
    return evaluation;
  }

  async create(dto: CreateEvaluationDto) {
    return this.dataSource.transaction(async (manager) => {
      const evaluation = await manager.save(manager.create(Evaluation, {
        coursId: dto.coursId,
        titre: dto.titre,
        type: dto.type || 'QUIZ',
        dureeMinutes: dto.dureeMinutes || 30,
        scoreMinimum: dto.scoreMinimum || 70,
        tentativesMax: dto.tentativesMax || 3,
      }));
      const questions = dto.questions.map((question, index) => manager.create(QuizQuestion, {
        evaluationId: evaluation.id,
        type: question.type || 'SINGLE_CHOICE',
        question: question.question,
        options: question.options,
        correctAnswers: question.correctAnswers,
        explanation: question.explanation,
        points: question.points || 1,
        ordre: index,
      }));
      await manager.save(questions);
      return this.get(evaluation.id);
    });
  }

  async submit(userId: string, evaluationId: string, dto: SubmitAttemptDto) {
    const candidate = await this.dataSource.getRepository(Candidat).findOne({ where: { utilisateurId: userId } });
    if (!candidate) throw new BadRequestException('Candidate profile not found.');
    const evaluation = await this.get(evaluationId);
    const previousAttempts = await this.attempts.count({ where: { evaluationId, candidatId: candidate.id } });
    if (previousAttempts >= evaluation.tentativesMax) throw new BadRequestException('No attempts remaining.');
    const maxPoints = evaluation.questions.reduce((sum, question) => sum + question.points, 0);
    const earned = evaluation.questions.reduce((sum, question) => {
      const given = [...(dto.answers[question.id] || [])].sort().join(',');
      const expected = [...question.correctAnswers].sort().join(',');
      return sum + (given === expected ? question.points : 0);
    }, 0);
    const score = maxPoints > 0 ? Math.round((earned / maxPoints) * 10000) / 100 : 0;
    const attempt = await this.attempts.save(this.attempts.create({
      evaluationId,
      candidatId: candidate.id,
      answers: dto.answers,
      score: String(score),
      passed: score >= evaluation.scoreMinimum,
      durationSeconds: dto.durationSeconds,
    }));
    return {
      id: attempt.id,
      score,
      passed: attempt.passed,
      scoreMinimum: evaluation.scoreMinimum,
      attemptsRemaining: Math.max(0, evaluation.tentativesMax - previousAttempts - 1),
      explanations: evaluation.questions.map((question) => ({
        questionId: question.id,
        correctAnswers: question.correctAnswers,
        explanation: question.explanation,
      })),
    };
  }

  async history(userId: string) {
    const candidate = await this.dataSource.getRepository(Candidat).findOne({ where: { utilisateurId: userId } });
    if (!candidate) return [];
    return this.attempts.find({ where: { candidatId: candidate.id }, relations: { evaluation: true }, order: { createdAt: 'DESC' } });
  }

  async questionAnalytics(evaluationId: string) {
    const evaluation = await this.get(evaluationId);
    const attempts = await this.attempts.find({ where: { evaluationId }, order: { createdAt: 'DESC' } });
    const totalQuestions = Math.max(evaluation.questions.length, 1);
    return evaluation.questions
      .sort((a, b) => a.ordre - b.ordre)
      .map((question) => {
        const rows = attempts.map((attempt) => {
          const given = [...(attempt.answers[question.id] || [])].sort().join(',');
          const expected = [...question.correctAnswers].sort().join(',');
          return given === expected;
        });
        const attemptsCount = rows.length;
        const correctCount = rows.filter(Boolean).length;
        const successRate = attemptsCount ? Math.round((correctCount / attemptsCount) * 10000) / 100 : 0;
        const avgAttemptTime = attemptsCount
          ? Math.round(attempts.reduce((sum, attempt) => sum + Math.round(attempt.durationSeconds / totalQuestions), 0) / attemptsCount)
          : 0;
        return {
          questionId: question.id,
          question: question.question,
          attempts: attemptsCount,
          correct: correctCount,
          incorrect: attemptsCount - correctCount,
          successRate,
          averageTimeSeconds: avgAttemptTime,
          weakTopic: successRate > 0 && successRate < 60,
        };
      });
  }
}
