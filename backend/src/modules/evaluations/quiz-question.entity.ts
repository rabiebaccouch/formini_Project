import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Evaluation } from './evaluation.entity';

@Entity('quiz_question')
export class QuizQuestion {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  evaluationId!: string;

  @Column({ type: 'enum', enum: ['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE'], default: 'SINGLE_CHOICE' })
  type!: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE';

  @Column({ type: 'text' })
  question!: string;

  @Column({ type: 'json' })
  options!: string[];

  @Column({ type: 'json' })
  correctAnswers!: number[];

  @Column({ type: 'text', nullable: true })
  explanation?: string | null;

  @Column({ type: 'int', unsigned: true, default: 1 })
  points!: number;

  @Column({ type: 'int', unsigned: true, default: 0 })
  ordre!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Evaluation, (evaluation) => evaluation.questions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'evaluationId' })
  evaluation!: Evaluation;
}
