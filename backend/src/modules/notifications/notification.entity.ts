import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Utilisateur } from '../auth/entities/utilisateur.entity';

@Entity('notification')
export class NotificationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  utilisateurId!: string;

  @Column({ type: 'enum', enum: ['INSCRIPTION', 'PROGRESSION', 'QUIZ', 'CERTIFICAT', 'MESSAGE', 'SYSTEME', 'PROMO'] })
  type!: string;

  @Column({ length: 200 })
  titre!: string;

  @Column({ type: 'text' })
  message!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  lien?: string | null;

  @Column({ default: false })
  lue!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Utilisateur, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'utilisateurId' })
  utilisateur!: Utilisateur;
}
