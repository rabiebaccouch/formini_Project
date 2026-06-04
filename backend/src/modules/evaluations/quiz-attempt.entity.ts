import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Candidat } from '../auth/entities/candidat.entity';
import { Evaluation } from './evaluation.entity';

@Entity('quiz_attempt')
export class QuizAttempt {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  evaluationId!: string;

  @Column()
  candidatId!: string;

  @Column({ type: 'json' })
  answers!: Record<string, number[]>;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  score!: string;

  @Column()
  passed!: boolean;

  @Column({ type: 'int', unsigned: true })
  durationSeconds!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Evaluation, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'evaluationId' })
  evaluation!: Evaluation;

  @ManyToOne(() => Candidat, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'candidatId' })
  candidat!: Candidat;
}
