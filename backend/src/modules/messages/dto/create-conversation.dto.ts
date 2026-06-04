import { ArrayMinSize, IsArray, IsIn, IsOptional, IsString } from 'class-validator';

export class CreateConversationDto {
  @IsIn(['DIRECT', 'GROUP'])
  type!: 'DIRECT' | 'GROUP';

  @IsOptional()
  @IsString()
  titre?: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  memberIds!: string[];
}
