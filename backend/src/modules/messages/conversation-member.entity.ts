import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Utilisateur } from '../auth/entities/utilisateur.entity';
import { ConversationEntity } from './conversation.entity';

@Entity('conversation_member')
export class ConversationMemberEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 36 })
  conversationId!: string;

  @Column({ type: 'varchar', length: 36 })
  utilisateurId!: string;

  @Column({ type: 'enum', enum: ['OWNER', 'ADMIN', 'MEMBER'], default: 'MEMBER' })
  role!: 'OWNER' | 'ADMIN' | 'MEMBER';

  @Column({ default: false })
  muted!: boolean;

  @Column({ default: false })
  pinned!: boolean;

  @Column({ default: false })
  archived!: boolean;

  @Column({ type: 'datetime', nullable: true })
  leftAt?: Date | null;

  @CreateDateColumn()
  joinedAt!: Date;

  @ManyToOne(() => ConversationEntity, (conversation) => conversation.membres, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'conversationId' })
  conversation!: ConversationEntity;

  @ManyToOne(() => Utilisateur, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'utilisateurId' })
  utilisateur!: Utilisateur;
}
