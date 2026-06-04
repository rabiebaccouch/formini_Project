import { IsNumber, IsObject, Min } from 'class-validator';

export class SubmitAttemptDto {
  @IsObject()
  answers!: Record<string, number[]>;

  @IsNumber()
  @Min(0)
  durationSeconds!: number;
}
