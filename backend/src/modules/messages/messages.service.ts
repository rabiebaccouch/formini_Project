import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, IsNull, Repository } from 'typeorm';
import { Formateur } from '../auth/entities/formateur.entity';
import { Utilisateur } from '../auth/entities/utilisateur.entity';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ConversationMemberEntity } from './conversation-member.entity';
import { ConversationEntity } from './conversation.entity';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageEntity } from './message.entity';
import { MessageRecipientEntity } from './message-recipient.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(MessageEntity) private readonly messages: Repository<MessageEntity>,
    @InjectRepository(MessageRecipientEntity) private readonly recipients: Repository<MessageRecipientEntity>,
    @InjectRepository(ConversationEntity) private readonly conversationsRepo: Repository<ConversationEntity>,
    @InjectRepository(ConversationMemberEntity) private readonly members: Repository<ConversationMemberEntity>,
    @InjectRepository(Utilisateur) private readonly users: Repository<Utilisateur>,
    @InjectRepository(Formateur) private readonly trainers: Repository<Formateur>,
    private readonly notifications: NotificationsService,
    private readonly activityLogs: ActivityLogsService,
  ) {}

  async contacts(currentUserId: string) {
    const [users, trainers] = await Promise.all([
      this.users.find({ where: { actif: true }, order: { prenom: 'ASC', nom: 'ASC' } }),
      this.trainers.find({ relations: { utilisateur: true } }),
    ]);
    const trainerMap = new Map(trainers.map((trainer) => [trainer.utilisateurId, trainer]));
    return users
      .filter((user) => user.id !== currentUserId)
      .map((user) => {
        const trainer = trainerMap.get(user.id);
        return {
          id: user.id,
          name: `${user.prenom} ${user.nom}`.trim() || user.email,
          email: user.email,
          initials: `${user.prenom?.[0] || user.email?.[0] || 'U'}${user.nom?.[0] || ''}`.toUpperCase(),
          role: user.role === 'FORMATEUR' ? `Trainer${trainer?.specialite ? ' - ' + trainer.specialite : ''}` : 'Student',
          backend: true,
          online: true,
        };
      });
  }

  async conversations(userId: string) {
    const conversationRows = await this.members.find({
      where: { utilisateurId: userId, leftAt: IsNull() },
      relations: { conversation: true },
      order: { joinedAt: 'DESC' },
    });
    const backendConversations = await Promise.all(conversationRows.map((member) => this.conversationSummary(member.conversationId, userId)));
    const items = await this.messages.find({
      where: [{ expediteurId: userId }, { destinataireId: userId }],
      relations: { expediteur: true, destinataire: true },
      order: { createdAt: 'DESC' },
      take: 200,
    });
    const map = new Map<string, any>();
    for (const message of items) {
      const other = message.expediteurId === userId ? message.destinataire : message.expediteur;
      if (!other || map.has(other.id)) continue;
      map.set(other.id, {
        userId: other.id,
        name: `${other.prenom} ${other.nom}`,
        email: other.email,
        lastMessage: this.preview(message),
        lastMessageAt: message.createdAt,
        unread: items.filter((item) => item.expediteurId === other.id && item.destinataireId === userId && !item.lu).length,
      });
    }
    return [...backendConversations.filter(Boolean), ...map.values()];
  }

  async createConversation(userId: string, dto: CreateConversationDto) {
    const memberIds = [...new Set([userId, ...(dto.memberIds || [])])];
    const users = await this.users.find({ where: { id: In(memberIds), actif: true } });
    if (users.length !== memberIds.length) throw new BadRequestException('One or more members were not found.');
    if (dto.type === 'GROUP' && memberIds.length < 2) throw new BadRequestException('A group needs at least one other member.');

    const conversation = await this.conversationsRepo.save(this.conversationsRepo.create({
      type: dto.type,
      titre: dto.type === 'GROUP' ? (dto.titre || 'New group').trim() : null,
      createdById: userId,
    }));
    await this.members.save(memberIds.map((id) => this.members.create({
      conversationId: conversation.id,
      utilisateurId: id,
      role: id === userId ? 'OWNER' : 'MEMBER',
    })));
    const creator = users.find((item) => item.id === userId);
    await Promise.all(memberIds.filter((id) => id !== userId).map((id) => this.notifications.createForUser({
      utilisateurId: id,
      type: 'MESSAGE',
      titre: dto.type === 'GROUP' ? `Added to ${conversation.titre}` : 'New conversation',
      message: `${creator?.prenom || 'A user'} started a conversation.`,
      lien: 'messages',
    })));
    return this.conversationSummary(conversation.id, userId);
  }

  async conversationThread(currentUserId: string, conversationId: string) {
    await this.ensureMember(conversationId, currentUserId);
    const rows = await this.messages.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
    });
    const ids = rows.map((message) => message.id);
    if (ids.length) await this.recipients.update({ utilisateurId: currentUserId, messageId: In(ids), readAt: IsNull() }, { readAt: new Date() });
    return Promise.all(rows.map((message) => this.toClientWithRecipients(message)));
  }

  async thread(currentUserId: string, otherUserId: string) {
    const rows = await this.messages.createQueryBuilder('message')
      .where(new Brackets((qb) => {
        qb.where('message.expediteurId = :current AND message.destinataireId = :other', { current: currentUserId, other: otherUserId })
          .orWhere('message.expediteurId = :other AND message.destinataireId = :current', { current: currentUserId, other: otherUserId });
      }))
      .orderBy('message.createdAt', 'ASC')
      .getMany();
    await this.messages.update({ expediteurId: otherUserId, destinataireId: currentUserId, lu: false }, { lu: true });
    return rows.map((message) => this.toClient(message));
  }

  async send(senderId: string, dto: SendMessageDto) {
    const text = String(dto.contenu || '').trim();
    if (!text && !dto.attachment) throw new BadRequestException('Message text or attachment is required.');
    if (dto.conversationId) return this.sendToConversation(senderId, dto);
    if (!dto.destinataireId) throw new BadRequestException('Recipient is required.');
    const recipient = await this.users.findOne({ where: { id: dto.destinataireId, actif: true } });
    if (!recipient) throw new NotFoundException('Recipient user was not found.');
    const meta = await this.messageMeta(senderId, dto);
    const message = await this.messages.save(this.messages.create({
      expediteurId: senderId,
      destinataireId: dto.destinataireId,
      coursId: dto.coursId || null,
      contenu: this.packContent(text, dto.attachment, undefined, meta),
      lu: false,
    }));
    await this.notifications.createForUser({
      utilisateurId: dto.destinataireId,
      type: 'MESSAGE',
      titre: 'New message',
      message: text || this.preview(message),
      lien: 'messages',
    });
    return this.toClient(message);
  }

  async sendToConversation(senderId: string, dto: SendMessageDto) {
    const text = String(dto.contenu || '').trim();
    if (!dto.conversationId) throw new BadRequestException('Conversation is required.');
    const memberRows = await this.activeMembers(dto.conversationId);
    if (!memberRows.some((member) => member.utilisateurId === senderId)) throw new ForbiddenException('You are not a member of this conversation.');
    const firstOther = memberRows.find((member) => member.utilisateurId !== senderId)?.utilisateurId || senderId;
    const meta = await this.messageMeta(senderId, dto);
    const message = await this.messages.save(this.messages.create({
      expediteurId: senderId,
      destinataireId: firstOther,
      conversationId: dto.conversationId,
      coursId: dto.coursId || null,
      contenu: this.packContent(text, dto.attachment, undefined, meta),
      lu: false,
    }));
    const recipients = memberRows
      .filter((member) => member.utilisateurId !== senderId)
      .map((member) => this.recipients.create({
        messageId: message.id,
        utilisateurId: member.utilisateurId,
        deliveredAt: new Date(),
      }));
    if (recipients.length) await this.recipients.save(recipients);
    const sender = await this.users.findOne({ where: { id: senderId } });
    await Promise.all(recipients.map((recipient) => this.notifications.createForUser({
      utilisateurId: recipient.utilisateurId,
      type: 'MESSAGE',
      titre: 'New group message',
      message: `${sender?.prenom || 'A member'}: ${text || this.preview(message)}`,
      lien: 'messages',
    })));
    return this.toClientWithRecipients(message);
  }

  async edit(userId: string, messageId: string, dto: { contenu?: string }) {
    const message = await this.messages.findOne({ where: { id: messageId } });
    if (!message) throw new NotFoundException('Message not found.');
    if (message.expediteurId !== userId) throw new ForbiddenException('You can only edit your own messages.');
    const body = this.unpackContent(message.contenu);
    const text = String(dto.contenu || '').trim();
    if (!text && !body.attachment) throw new BadRequestException('Message text or attachment is required.');
    message.contenu = this.packContent(text, body.attachment, body.reactions, {
      replyToMessageId: body.replyToMessageId,
      forwardedFromMessageId: body.forwardedFromMessageId,
      editedAt: new Date().toISOString(),
    });
    const saved = await this.messages.save(message);
    return this.toClientWithRecipients(saved);
  }

  async forward(senderId: string, messageId: string, dto: SendMessageDto) {
    const original = await this.messages.findOne({ where: { id: messageId } });
    if (!original) throw new NotFoundException('Message not found.');
    await this.assertCanReadMessage(senderId, original);
    const body = this.unpackContent(original.contenu);
    return this.send(senderId, {
      ...dto,
      contenu: dto.contenu ?? body.text,
      attachment: dto.attachment ?? body.attachment,
      forwardedFromMessageId: original.id,
    });
  }

  async delete(userId: string, messageId: string) {
    const message = await this.messages.findOne({ where: { id: messageId } });
    if (!message) throw new NotFoundException('Message not found.');
    if (message.conversationId) await this.ensureMember(message.conversationId, userId);
    if (!message.conversationId && message.expediteurId !== userId && message.destinataireId !== userId) {
      throw new ForbiddenException('You cannot delete this message.');
    }
    await this.messages.delete(message.id);
    await this.activityLogs.record({
      utilisateurId: userId,
      actorRole: 'USER',
      action: 'deleted_message',
      metadata: {
        messageId: message.id,
        expediteurId: message.expediteurId,
        destinataireId: message.destinataireId,
        conversationId: message.conversationId,
      },
    });
    return { id: message.id };
  }

  async react(userId: string, messageId: string, reaction: string | null) {
    const message = await this.messages.findOne({ where: { id: messageId } });
    if (!message) throw new NotFoundException('Message not found.');
    if (message.conversationId) await this.ensureMember(message.conversationId, userId);
    if (!message.conversationId && message.expediteurId !== userId && message.destinataireId !== userId) {
      throw new ForbiddenException('You cannot react to this message.');
    }
    const allowed = ['\uD83D\uDC4D', '\u2764\uFE0F', '\uD83D\uDE02', '\uD83D\uDE2E', '\uD83D\uDC4F', '\uD83D\uDD25'];
    const body = this.unpackContent(message.contenu);
    const reactions = { ...(body.reactions || {}) };
    if (!reaction) {
      delete reactions[userId];
    } else {
      if (!allowed.includes(reaction)) throw new BadRequestException('Unsupported reaction.');
      reactions[userId] = reaction;
    }
    message.contenu = this.packContent(body.text, body.attachment, reactions, {
      replyToMessageId: body.replyToMessageId,
      forwardedFromMessageId: body.forwardedFromMessageId,
      editedAt: body.editedAt,
    });
    const saved = await this.messages.save(message);
    return this.toClientWithRecipients(saved);
  }

  async updateConversationState(userId: string, conversationId: string, dto: { pinned?: boolean; archived?: boolean }) {
    const member = await this.ensureMember(conversationId, userId);
    if (typeof dto.pinned === 'boolean') member.pinned = dto.pinned;
    if (typeof dto.archived === 'boolean') member.archived = dto.archived;
    await this.members.save(member);
    return this.conversationSummary(conversationId, userId);
  }

  async leaveConversation(userId: string, conversationId: string) {
    const member = await this.ensureMember(conversationId, userId);
    member.leftAt = new Date();
    await this.members.save(member);
    return { conversationId };
  }

  private async conversationSummary(conversationId: string, userId: string) {
    const [conversation, memberRows, lastMessage] = await Promise.all([
      this.conversationsRepo.findOne({ where: { id: conversationId } }),
      this.members.find({ where: { conversationId, leftAt: IsNull() }, relations: { utilisateur: true } }),
      this.messages.findOne({ where: { conversationId }, order: { createdAt: 'DESC' } }),
    ]);
    if (!conversation) return null;
    const messageIds = (await this.messages.find({ where: { conversationId }, select: { id: true } })).map((message) => message.id);
    const unread = messageIds.length
      ? await this.recipients.count({ where: { utilisateurId: userId, messageId: In(messageIds), readAt: IsNull() } })
      : 0;
    const self = memberRows.find((member) => member.utilisateurId === userId);
    const title = conversation.type === 'GROUP'
      ? conversation.titre || 'Group'
      : memberRows.filter((member) => member.utilisateurId !== userId).map((member) => this.userName(member.utilisateur)).join(', ') || 'Conversation';
    return {
      id: conversation.id,
      conversationId: conversation.id,
      name: title,
      type: conversation.type,
      group: conversation.type === 'GROUP',
      initials: this.initialsFromName(title),
      role: `${memberRows.length} members`,
      pinned: !!self?.pinned,
      archived: !!self?.archived,
      online: true,
      backend: true,
      members: memberRows.map((member) => ({
        id: member.utilisateurId,
        name: this.userName(member.utilisateur),
        email: member.utilisateur.email,
        initials: this.initialsFromName(this.userName(member.utilisateur)),
        role: member.utilisateur.role === 'FORMATEUR' ? 'Trainer' : 'Student',
      })),
      lastMessage: lastMessage ? this.preview(lastMessage) : 'No messages yet',
      lastMessageAt: lastMessage?.createdAt,
      unread,
    };
  }

  private async ensureMember(conversationId: string, userId: string) {
    const member = await this.members.findOne({ where: { conversationId, utilisateurId: userId, leftAt: IsNull() } });
    if (!member) throw new ForbiddenException('You are not a member of this conversation.');
    return member;
  }

  private activeMembers(conversationId: string) {
    return this.members.find({ where: { conversationId, leftAt: IsNull() } });
  }

  private async messageMeta(userId: string, dto: SendMessageDto) {
    if (dto.replyToMessageId) {
      const reply = await this.messages.findOne({ where: { id: dto.replyToMessageId } });
      if (!reply) throw new NotFoundException('Reply target was not found.');
      await this.assertCanReadMessage(userId, reply);
    }
    if (dto.forwardedFromMessageId) {
      const forwarded = await this.messages.findOne({ where: { id: dto.forwardedFromMessageId } });
      if (!forwarded) throw new NotFoundException('Forwarded message was not found.');
      await this.assertCanReadMessage(userId, forwarded);
    }
    return {
      replyToMessageId: dto.replyToMessageId || undefined,
      forwardedFromMessageId: dto.forwardedFromMessageId || undefined,
    };
  }

  private async assertCanReadMessage(userId: string, message: MessageEntity) {
    if (message.conversationId) {
      await this.ensureMember(message.conversationId, userId);
      return;
    }
    if (message.expediteurId !== userId && message.destinataireId !== userId) {
      throw new ForbiddenException('You cannot access this message.');
    }
  }

  private async toClientWithRecipients(message: MessageEntity) {
    const recipients = await this.recipients.find({ where: { messageId: message.id } });
    const readBy = Object.fromEntries(recipients.filter((recipient) => recipient.readAt).map((recipient) => [recipient.utilisateurId, recipient.readAt]));
    return { ...this.toClient(message), readBy, recipients };
  }

  private packContent(
    text: string,
    attachment?: SendMessageDto['attachment'],
    reactions?: Record<string, string>,
    meta?: { replyToMessageId?: string; forwardedFromMessageId?: string; editedAt?: string },
  ): string {
    const hasMeta = !!(meta?.replyToMessageId || meta?.forwardedFromMessageId || meta?.editedAt);
    if (!attachment && !Object.keys(reactions || {}).length && !hasMeta) return text;
    return JSON.stringify({
      v: 1,
      text,
      attachment,
      reactions: reactions || {},
      replyToMessageId: meta?.replyToMessageId,
      forwardedFromMessageId: meta?.forwardedFromMessageId,
      editedAt: meta?.editedAt,
    });
  }

  private unpackContent(raw: string): {
    text: string;
    attachment?: SendMessageDto['attachment'];
    reactions?: Record<string, string>;
    replyToMessageId?: string;
    forwardedFromMessageId?: string;
    editedAt?: string;
  } {
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.v === 1) {
        return {
          text: String(parsed.text || ''),
          attachment: parsed.attachment,
          reactions: parsed.reactions || {},
          replyToMessageId: parsed.replyToMessageId || undefined,
          forwardedFromMessageId: parsed.forwardedFromMessageId || undefined,
          editedAt: parsed.editedAt || undefined,
        };
      }
    } catch {}
    return { text: raw, reactions: {} };
  }

  private preview(message: MessageEntity): string {
    const body = this.unpackContent(message.contenu);
    if (body.text) return body.text;
    if (body.attachment?.type === 'image') return `Image: ${body.attachment.name}`;
    if (body.attachment?.type === 'audio') return `Voice: ${body.attachment.name}`;
    if (body.attachment) return `File: ${body.attachment.name}`;
    return '';
  }

  private toClient(message: MessageEntity) {
    const body = this.unpackContent(message.contenu);
    return {
      id: message.id,
      senderId: message.expediteurId,
      recipientId: message.destinataireId,
      conversationId: message.conversationId,
      contenu: body.text,
      text: body.text,
      attachment: body.attachment,
      reactions: body.reactions || {},
      replyToMessageId: body.replyToMessageId,
      forwardedFromMessageId: body.forwardedFromMessageId,
      forwarded: !!body.forwardedFromMessageId,
      editedAt: body.editedAt,
      lu: message.lu,
      createdAt: message.createdAt,
    };
  }

  private userName(user: Utilisateur) {
    return `${user.prenom || ''} ${user.nom || ''}`.trim() || user.email;
  }

  private initialsFromName(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return `${parts[0]?.[0] || 'U'}${parts[1]?.[0] || ''}`.toUpperCase();
  }
}
