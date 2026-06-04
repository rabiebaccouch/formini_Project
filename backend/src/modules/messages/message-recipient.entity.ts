import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Utilisateur } from '../auth/entities/utilisateur.entity';
import { MessageEntity } from './message.entity';

@Entity('message_recipient')
export class MessageRecipientEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 36 })
  messageId!: string;

  @Column({ type: 'varchar', length: 36 })
  utilisateurId!: string;

  @Column({ type: 'datetime', nullable: true })
  deliveredAt?: Date | null;

  @Column({ type: 'datetime', nullable: true })
  readAt?: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => MessageEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'messageId' })
  message!: MessageEntity;

  @ManyToOne(() => Utilisateur, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'utilisateurId' })
  utilisateur!: Utilisateur;
}
