import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('payment')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 36 })
  utilisateurId!: string;

  @Column({ type: 'varchar', length: 36, nullable: true })
  coursId?: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: string;

  @Column({ length: 10, default: 'USD' })
  currency!: string;

  @Column({ type: 'enum', enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'], default: 'PENDING' })
  status!: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

  @Column({ type: 'varchar', length: 255, nullable: true })
  providerRef?: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}
