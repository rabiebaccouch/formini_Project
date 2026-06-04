import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Utilisateur } from './utilisateur.entity';

@Entity('candidat')
export class Candidat {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  utilisateurId!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  objectifApprentissage?: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => Utilisateur, (utilisateur) => utilisateur.candidat, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'utilisateurId' })
  utilisateur!: Utilisateur;
}
