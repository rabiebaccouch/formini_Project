import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('inscription')
export class InscriptionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  candidatId!: string;

  @Column()
  coursId!: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  progression!: string;

  @Column({ type: 'enum', enum: ['ACTIF', 'COMPLETE', 'ABANDONNE', 'SUSPENDU'], default: 'ACTIF' })
  statut!: 'ACTIF' | 'COMPLETE' | 'ABANDONNE' | 'SUSPENDU';

  @Column({ default: false })
  certificatDisponible!: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  scoreGlobal?: string | null;

  @Column({ type: 'datetime', nullable: true })
  dateFin?: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
