import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './activity-log.entity';

@Injectable()
export class ActivityLogsService {
  constructor(@InjectRepository(ActivityLog) private readonly logs: Repository<ActivityLog>) {}

  async record(input: {
    utilisateurId?: string | null;
    actorRole?: string;
    action: string;
    metadata?: Record<string, any> | null;
    ipAddress?: string | null;
  }) {
    try {
      return await this.logs.save(this.logs.create({
        utilisateurId: input.utilisateurId || null,
        actorRole: input.actorRole || 'SYSTEM',
        action: input.action,
        metadata: input.metadata || null,
        ipAddress: input.ipAddress || null,
      }));
    } catch {
      return null;
    }
  }

  async list(query: any) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const qb = this.logs.createQueryBuilder('log');
    if (query.action) qb.andWhere('log.action = :action', { action: query.action });
    if (query.role) qb.andWhere('log.actorRole = :role', { role: query.role });
    if (query.search) {
      qb.andWhere('(log.action LIKE :q OR CAST(log.metadata AS CHAR) LIKE :q)', { q: `%${query.search}%` });
    }
    qb.orderBy('log.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
