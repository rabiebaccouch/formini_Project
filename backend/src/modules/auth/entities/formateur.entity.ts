import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Utilisateur } from './utilisateur.entity';

export type FormateurStatut = 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'SUSPENDU';

@Entity('formateur')
export class Formateur {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  utilisateurId!: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  specialite?: string | null;

  @Column({ type: 'enum', enum: ['EN_ATTENTE', 'VALIDE', 'REJETE', 'SUSPENDU'], default: 'EN_ATTENTE' })
  statut!: FormateurStatut;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  noteGlobale!: string;

  @Column({ type: 'int', unsigned: true, default: 0 })
  totalEtudiants!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => Utilisateur, (utilisateur) => utilisateur.formateur, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'utilisateurId' })
  utilisateur!: Utilisateur;
}
