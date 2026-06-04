import { IsArray, IsNumber, IsOptional, IsString, IsUrl, Min } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  titre!: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsString()
  description!: string;

  @IsOptional()
  @IsString()
  descriptionCourte?: string;

  @IsString()
  categorieId!: string;

  @IsOptional()
  @IsString()
  niveau?: 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';

  @IsOptional()
  @IsString()
  langue?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  prix?: number;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @IsOptional()
  @IsUrl()
  videoIntro?: string;

  @IsOptional()
  @IsArray()
  objectifs?: string[];

  @IsOptional()
  @IsArray()
  tags?: string[];
}
