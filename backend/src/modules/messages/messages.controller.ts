import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { CurrentUser, RequestUser } from '../../common/current-user.decorator';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagesService } from './messages.service';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get('conversations')
  async conversations(@CurrentUser() user: RequestUser) {
    return ok(await this.messages.conversations(user.sub), 'Conversations loaded');
  }

  @Post('conversations')
  async createConversation(@CurrentUser() user: RequestUser, @Body() dto: CreateConversationDto) {
    return ok(await this.messages.createConversation(user.sub, dto), 'Conversation created');
  }

  @Get('conversations/:conversationId')
  async conversationThread(@CurrentUser() user: RequestUser, @Param('conversationId') conversationId: string) {
    return ok(await this.messages.conversationThread(user.sub, conversationId), 'Conversation messages loaded');
  }

  @Patch('conversations/:conversationId/state')
  async conversationState(@CurrentUser() user: RequestUser, @Param('conversationId') conversationId: string, @Body() dto: { pinned?: boolean; archived?: boolean }) {
    return ok(await this.messages.updateConversationState(user.sub, conversationId, dto), 'Conversation state updated');
  }

  @Patch('conversations/:conversationId/leave')
  async leaveConversation(@CurrentUser() user: RequestUser, @Param('conversationId') conversationId: string) {
    return ok(await this.messages.leaveConversation(user.sub, conversationId), 'Conversation left');
  }

  @Get('contacts')
  async contacts(@CurrentUser() user: RequestUser) {
    return ok(await this.messages.contacts(user.sub), 'Contacts loaded');
  }

  @Get(':userId')
  async thread(@CurrentUser() user: RequestUser, @Param('userId') userId: string) {
    return ok(await this.messages.thread(user.sub, userId), 'Messages loaded');
  }

  @Post()
  async send(@CurrentUser() user: RequestUser, @Body() dto: SendMessageDto) {
    return ok(await this.messages.send(user.sub, dto), 'Message sent');
  }

  @Patch(':messageId/reaction')
  async react(@CurrentUser() user: RequestUser, @Param('messageId') messageId: string, @Body() dto: { reaction?: string | null }) {
    return ok(await this.messages.react(user.sub, messageId, dto.reaction || null), 'Reaction updated');
  }

  @Patch(':messageId')
  async edit(@CurrentUser() user: RequestUser, @Param('messageId') messageId: string, @Body() dto: { contenu?: string }) {
    return ok(await this.messages.edit(user.sub, messageId, dto), 'Message edited');
  }

  @Post(':messageId/forward')
  async forward(@CurrentUser() user: RequestUser, @Param('messageId') messageId: string, @Body() dto: SendMessageDto) {
    return ok(await this.messages.forward(user.sub, messageId, dto), 'Message forwarded');
  }

  @Delete(':messageId')
  async delete(@CurrentUser() user: RequestUser, @Param('messageId') messageId: string) {
    return ok(await this.messages.delete(user.sub, messageId), 'Message deleted');
  }
}
