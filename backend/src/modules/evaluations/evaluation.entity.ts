import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Cours } from '../catalogue/entities/cours.entity';
import { QuizQuestion } from './quiz-question.entity';

@Entity('evaluation')
export class Evaluation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 36 })
  coursId!: string;

  @Column({ type: 'varchar', length: 36, nullable: true })
  leconId?: string | null;

  @Column({ length: 300 })
  titre!: string;

  @Column({ type: 'enum', enum: ['QUIZ', 'EXAMEN_FINAL', 'DEVOIR'] })
  type!: 'QUIZ' | 'EXAMEN_FINAL' | 'DEVOIR';

  @Column({ type: 'int', unsigned: true, default: 30 })
  dureeMinutes!: number;

  @Column({ type: 'int', unsigned: true, default: 70 })
  scoreMinimum!: number;

  @Column({ type: 'int', unsigned: true, default: 3 })
  tentativesMax!: number;

  @Column({ default: true })
  actif!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Cours, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'coursId' })
  cours!: Cours;

  @OneToMany(() => QuizQuestion, (question) => question.evaluation, { cascade: true })
  questions!: QuizQuestion[];
}
