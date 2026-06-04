import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Cours } from './cours.entity';

@Entity('lecon')
export class Lecon {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  sectionId!: string;

  @Column()
  coursId!: string;

  @Column({ length: 300 })
  titre!: string;

  @Column({ type: 'enum', enum: ['VIDEO', 'DOCUMENT', 'QUIZ', 'DEVOIR', 'TEXTE'], default: 'VIDEO' })
  type!: 'VIDEO' | 'DOCUMENT' | 'QUIZ' | 'DEVOIR' | 'TEXTE';

  @Column({ type: 'longtext', nullable: true })
  contenu?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  videoUrl?: string | null;

  @Column({ type: 'int', unsigned: true, default: 0 })
  videoDuree!: number;

  @Column({ type: 'int', unsigned: true, default: 0 })
  ordre!: number;

  @Column({ default: false })
  estGratuit!: boolean;

  @Column({ type: 'int', unsigned: true, default: 10 })
  xpRecompense!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Cours, (cours) => cours.lecons, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'coursId' })
  cours!: Cours;
}
