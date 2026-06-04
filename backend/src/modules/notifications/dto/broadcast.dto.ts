import { IsEnum, IsString, MinLength } from 'class-validator';

export class BroadcastDto {
  @IsEnum(['all', 'candidates', 'trainers'])
  audience!: 'all' | 'candidates' | 'trainers';

  @IsString()
  @MinLength(2)
  message!: string;
}
