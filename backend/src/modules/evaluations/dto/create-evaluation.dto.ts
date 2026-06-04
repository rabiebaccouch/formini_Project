import { IsArray, IsEnum, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class QuestionDto {
  @IsOptional()
  @IsEnum(['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE'])
  type?: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE';

  @IsString()
  question!: string;

  @IsArray()
  options!: string[];

  @IsArray()
  correctAnswers!: number[];

  @IsOptional()
  @IsString()
  explanation?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  points?: number;
}

export class CreateEvaluationDto {
  @IsString()
  coursId!: string;

  @IsString()
  titre!: string;

  @IsOptional()
  @IsEnum(['QUIZ', 'EXAMEN_FINAL', 'DEVOIR'])
  type?: 'QUIZ' | 'EXAMEN_FINAL' | 'DEVOIR';

  @IsOptional()
  @IsNumber()
  dureeMinutes?: number;

  @IsOptional()
  @IsNumber()
  scoreMinimum?: number;

  @IsOptional()
  @IsNumber()
  tentativesMax?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionDto)
  questions!: QuestionDto[];
}
