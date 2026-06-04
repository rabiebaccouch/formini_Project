import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Utilisateur } from '../auth/entities/utilisateur.entity';
import { BroadcastDto } from './dto/broadcast.dto';
import { NotificationEntity } from './notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(NotificationEntity) private readonly notifications: Repository<NotificationEntity>,
    @InjectRepository(Utilisateur) private readonly users: Repository<Utilisateur>,
  ) {}

  async list(userId: string) {
    return this.notifications.find({ where: { utilisateurId: userId }, order: { createdAt: 'DESC' }, take: 50 });
  }

  async markRead(userId: string, id: string) {
    await this.notifications.update({ id, utilisateurId: userId }, { lue: true });
    return { id };
  }

  async markAllRead(userId: string) {
    await this.notifications.update({ utilisateurId: userId, lue: false }, { lue: true });
    return { updated: true };
  }

  async createForUser(dto: { utilisateurId: string; type: string; titre: string; message: string; lien?: string | null }) {
    return this.notifications.save(this.notifications.create({
      utilisateurId: dto.utilisateurId,
      type: dto.type,
      titre: dto.titre,
      message: dto.message,
      lien: dto.lien || null,
    }));
  }

  async broadcast(dto: BroadcastDto) {
    const roles = dto.audience === 'all' ? ['CANDIDAT', 'FORMATEUR'] : dto.audience === 'candidates' ? ['CANDIDAT'] : ['FORMATEUR'];
    const users = await this.users.find({ where: { role: In(roles as any), actif: true } });
    const rows = users.map((user) => this.notifications.create({
      utilisateurId: user.id,
      type: 'SYSTEME',
      titre: 'Admin broadcast',
      message: dto.message.trim(),
      lien: 'dashboard',
    }));
    if (rows.length) await this.notifications.save(rows);
    return { delivered: rows.length };
  }
}
