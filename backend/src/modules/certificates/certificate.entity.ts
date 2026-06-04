import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('certificat')
export class Certificate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  inscriptionId!: string;

  @Column()
  candidatId!: string;

  @Column()
  coursId!: string;

  @Column({ length: 50, unique: true })
  codeVerification!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  qrCodeUrl?: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  pdfUrl?: string | null;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  scoreObtenu!: string;

  @CreateDateColumn()
  dateEmission!: Date;

  @Column({ default: true })
  valide!: boolean;
}
