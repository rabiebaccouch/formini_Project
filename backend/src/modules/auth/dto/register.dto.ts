import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  prenom!: string;

  @IsString()
  nom!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  motDePasse!: string;

  @IsEnum(['CANDIDAT', 'FORMATEUR'])
  role!: 'CANDIDAT' | 'FORMATEUR';

  @IsOptional()
  @IsString()
  telephone?: string;

  @IsOptional()
  @IsString()
  niveauExperience?: 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';

  @IsOptional()
  @IsString()
  objectifApprentissage?: string;

  @IsOptional()
  @IsString()
  specialite?: string;
}
