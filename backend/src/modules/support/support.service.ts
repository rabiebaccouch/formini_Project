import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { SupportTicket } from './support-ticket.entity';

@Injectable()
export class SupportService {
  constructor(
    @InjectRepository(SupportTicket) private readonly tickets: Repository<SupportTicket>,
    private readonly activityLogs: ActivityLogsService,
  ) {}

  async create(dto: { type?: string; subject?: string; message?: string; email?: string; courseId?: string }) {
    const subject = this.clean(dto.subject || '').slice(0, 160);
    const message = this.clean(dto.message || '').slice(0, 4000);
    if (!subject || !message) throw new BadRequestException('Subject and message are required.');
    const type = this.ticketType(dto.type);
    const ticket = await this.tickets.save(this.tickets.create({
      type,
      subject,
      message,
      email: this.clean(dto.email || '').slice(0, 255) || null,
      courseId: this.clean(dto.courseId || '').slice(0, 36) || null,
      status: 'OPEN',
    }));
    await this.activityLogs.record({
      actorRole: 'GUEST',
      action: 'support_ticket',
      metadata: { ticketId: ticket.id, type: ticket.type, email: ticket.email, courseId: ticket.courseId },
    });
    return ticket;
  }

  async list(query: any) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 10)));
    const qb = this.tickets.createQueryBuilder('ticket');
    if (query.status) qb.andWhere('ticket.status = :status', { status: String(query.status).toUpperCase() });
    if (query.type) qb.andWhere('ticket.type = :type', { type: this.ticketType(query.type) });
    if (query.search) qb.andWhere('(ticket.subject LIKE :q OR ticket.message LIKE :q OR ticket.email LIKE :q)', { q: `%${query.search}%` });
    qb.orderBy('ticket.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  private ticketType(value?: string): SupportTicket['type'] {
    const type = String(value || 'ticket').trim().toLowerCase();
    return ['faq', 'ticket', 'contact', 'bug', 'course_support'].includes(type) ? type as SupportTicket['type'] : 'ticket';
  }

  private clean(value: string): string {
    return value.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
  }
}
