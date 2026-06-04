import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { ConversationMemberEntity } from './conversation-member.entity';

export type ConversationType = 'DIRECT' | 'GROUP';

@Entity('conversation')
export class ConversationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'enum', enum: ['DIRECT', 'GROUP'], default: 'DIRECT' })
  type!: ConversationType;

  @Column({ type: 'varchar', length: 180, nullable: true })
  titre?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar?: string | null;

  @Column({ type: 'varchar', length: 36 })
  createdById!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => ConversationMemberEntity, (member) => member.conversation)
  membres!: ConversationMemberEntity[];
}
