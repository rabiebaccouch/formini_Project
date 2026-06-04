import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Utilisateur } from '../auth/entities/utilisateur.entity';
import { Cours } from '../catalogue/entities/cours.entity';

@Entity('message')
export class MessageEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 36 })
  expediteurId!: string;

  @Column({ type: 'varchar', length: 36 })
  destinataireId!: string;

  @Column({ type: 'varchar', length: 36, nullable: true })
  coursId?: string | null;

  @Column({ type: 'varchar', length: 36, nullable: true })
  conversationId?: string | null;

  @Column({ type: 'text' })
  contenu!: string;

  @Column({ default: false })
  lu!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Utilisateur, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'expediteurId' })
  expediteur!: Utilisateur;

  @ManyToOne(() => Utilisateur, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'destinataireId' })
  destinataire!: Utilisateur;

  @ManyToOne(() => Cours, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'coursId' })
  cours?: Cours | null;
}
