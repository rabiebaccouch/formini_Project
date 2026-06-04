import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('activity_log')
export class ActivityLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 36, nullable: true })
  utilisateurId?: string | null;

  @Column({ type: 'varchar', length: 80 })
  actorRole!: string;

  @Column({ type: 'varchar', length: 120 })
  action!: string;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any> | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  ipAddress?: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}
