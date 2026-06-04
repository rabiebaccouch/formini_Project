import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('lesson_progress')
export class LessonProgressEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  candidatId!: string;

  @Column()
  coursId!: string;

  @Column()
  leconId!: string;

  @Column({ default: false })
  completed!: boolean;

  @Column({ type: 'int', unsigned: true, default: 0 })
  watchSeconds!: number;

  @UpdateDateColumn()
  updatedAt!: Date;
}
