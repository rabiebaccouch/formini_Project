import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Candidat } from './candidat.entity';
import { Formateur } from './formateur.entity';

export type UserRole = 'CANDIDAT' | 'FORMATEUR';

@Entity('utilisateur')
export class Utilisateur {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 100 })
  prenom!: string;

  @Column({ length: 100 })
  nom!: string;

  @Column({ unique: true, length: 255 })
  email!: string;

  @Column({ length: 255, select: false })
  motDePasse!: string;

  @Column({ type: 'enum', enum: ['CANDIDAT', 'FORMATEUR'] })
  role!: UserRole;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar?: string | null;

  @Column({ type: 'text', nullable: true })
  bio?: string | null;

  @Column({ length: 10, default: 'fr' })
  langue!: string;

  @Column({ type: 'enum', enum: ['DEBUTANT', 'INTERMEDIAIRE', 'AVANCE'], default: 'DEBUTANT' })
  niveauExperience!: 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';

  @Column({ default: false })
  emailVerifie!: boolean;

  @Column({ default: true })
  actif!: boolean;

  @Column({ type: 'int', unsigned: true, default: 0 })
  xp!: number;

  @Column({ type: 'int', unsigned: true, default: 0 })
  streakJours!: number;

  @Column({ type: 'varchar', length: 500, nullable: true, select: false })
  refreshToken?: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToOne(() => Candidat, (candidat) => candidat.utilisateur)
  candidat?: Candidat;

  @OneToOne(() => Formateur, (formateur) => formateur.utilisateur)
  formateur?: Formateur;
}
