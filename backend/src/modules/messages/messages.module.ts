import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Formateur } from '../auth/entities/formateur.entity';
import { Utilisateur } from '../auth/entities/utilisateur.entity';
import { NotificationsModule } from '../notifications/notifications.module';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';
import { ConversationMemberEntity } from './conversation-member.entity';
import { ConversationEntity } from './conversation.entity';
import { MessageEntity } from './message.entity';
import { MessageRecipientEntity } from './message-recipient.entity';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';

@Module({
  imports: [
    ConfigModule,
    JwtModule.register({}),
    ActivityLogsModule,
    NotificationsModule,
    TypeOrmModule.forFeature([MessageEntity, MessageRecipientEntity, ConversationEntity, ConversationMemberEntity, Utilisateur, Formateur]),
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
