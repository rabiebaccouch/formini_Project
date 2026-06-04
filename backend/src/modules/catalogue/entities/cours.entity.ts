import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Formateur } from '../../auth/entities/formateur.entity';
import { Categorie } from './categorie.entity';
import { Lecon } from './lecon.entity';

export type CourseStatus = 'BROUILLON' | 'EN_REVISION' | 'PUBLIE' | 'ARCHIVE' | 'REJETE';

@Entity('cours')
export class Cours {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 300 })
  titre!: string;

  @Column({ length: 300, unique: true })
  slug!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  descriptionCourte?: string | null;

  @Column()
  formateurId!: string;

  @Column()
  categorieId!: string;

  @Column({ type: 'enum', enum: ['DEBUTANT', 'INTERMEDIAIRE', 'AVANCE'], default: 'DEBUTANT' })
  niveau!: 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';

  @Column({ length: 10, default: 'fr' })
  langue!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  prix!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  videoIntro?: string | null;

  @Column({ type: 'enum', enum: ['BROUILLON', 'EN_REVISION', 'PUBLIE', 'ARCHIVE', 'REJETE'], default: 'BROUILLON' })
  statut!: CourseStatus;

  @Column({ type: 'int', unsigned: true, default: 0 })
  dureeTotal!: number;

  @Column({ type: 'int', unsigned: true, default: 0 })
  nombreLecons!: number;

  @Column({ type: 'json', nullable: true })
  objectifs?: string[] | null;

  @Column({ type: 'json', nullable: true })
  prerequis?: string[] | null;

  @Column({ type: 'json', nullable: true })
  tags?: string[] | null;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  noteGlobale!: string;

  @Column({ type: 'int', unsigned: true, default: 0 })
  nombreAvis!: number;

  @Column({ type: 'int', unsigned: true, default: 0 })
  nombreInscrits!: number;

  @Column({ type: 'int', unsigned: true, default: 70 })
  scoreMini!: number;

  @Column({ default: false })
  isBestseller!: boolean;

  @Column({ default: false })
  isFeatured!: boolean;

  @Column({ type: 'datetime', nullable: true })
  publishedAt?: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Formateur, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'formateurId' })
  formateur!: Formateur;

  @ManyToOne(() => Categorie, (categorie) => categorie.cours, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categorieId' })
  categorie!: Categorie;

  @OneToMany(() => Lecon, (lecon) => lecon.cours, { cascade: true })
  lecons!: Lecon[];
}
