import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Cours } from './cours.entity';

@Entity('categorie')
export class Categorie {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 150, unique: true })
  nom!: string;

  @Column({ length: 150, unique: true })
  slug!: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ length: 50, default: 'book' })
  icone!: string;

  @Column({ length: 20, default: '#7c3aed' })
  couleur!: string;

  @Column({ type: 'int', unsigned: true, default: 0 })
  ordre!: number;

  @Column({ default: true })
  actif!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => Cours, (cours) => cours.categorie)
  cours!: Cours[];
}
