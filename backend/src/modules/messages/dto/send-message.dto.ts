import { IsIn, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class MessageAttachmentDto {
  @IsIn(['image', 'audio', 'file'])
  type!: 'image' | 'audio' | 'file';

  @IsString()
  name!: string;

  @IsString()
  url!: string;

  @IsString()
  mimeType!: string;

  @IsNumber()
  @Min(0)
  size!: number;
}

export class SendMessageDto {
  @IsOptional()
  @IsString()
  destinataireId?: string;

  @IsOptional()
  @IsString()
  conversationId?: string;

  @IsOptional()
  @IsString()
  contenu?: string;

  @IsOptional()
  @IsString()
  coursId?: string;

  @IsOptional()
  @IsString()
  replyToMessageId?: string;

  @IsOptional()
  @IsString()
  forwardedFromMessageId?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => MessageAttachmentDto)
  attachment?: MessageAttachmentDto;
}
