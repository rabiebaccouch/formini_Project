import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { DataSource, Repository } from 'typeorm';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Administrateur } from './entities/administrateur.entity';
import { Candidat } from './entities/candidat.entity';
import { Formateur } from './entities/formateur.entity';
import { Utilisateur } from './entities/utilisateur.entity';

interface AuthPayload {
  sub: string;
  email: string;
  role: 'CANDIDAT' | 'FORMATEUR' | 'ADMIN';
  kind: 'user' | 'admin';
}

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly activityLogs: ActivityLogsService,
    @InjectRepository(Utilisateur) private readonly users: Repository<Utilisateur>,
    @InjectRepository(Administrateur) private readonly admins: Repository<Administrateur>,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const exists = await this.users.exist({ where: { email } });
    if (exists) throw new ConflictException('An account with this email already exists.');

    const passwordHash = await bcrypt.hash(dto.motDePasse, 12);
    const user = await this.dataSource.transaction(async (manager) => {
      const utilisateur = manager.create(Utilisateur, {
        prenom: dto.prenom.trim(),
        nom: dto.nom.trim(),
        email,
        motDePasse: passwordHash,
        role: dto.role,
        langue: 'fr',
        emailVerifie: false,
        actif: true,
        xp: 0,
        streakJours: 0,
      });
      const savedUser = await manager.save(utilisateur);

      if (dto.role === 'FORMATEUR') {
        await manager.save(manager.create(Formateur, {
          utilisateurId: savedUser.id,
          specialite: dto.specialite?.trim() || null,
        }));
      } else {
        await manager.save(manager.create(Candidat, {
          utilisateurId: savedUser.id,
          objectifApprentissage: dto.objectifApprentissage || null,
        }));
      }

      return savedUser;
    });

    await this.activityLogs.record({
      utilisateurId: user.id,
      actorRole: user.role,
      action: 'registration',
      metadata: { email: user.email, role: user.role },
    });

    return this.createSession(user, 'user');
  }

  async googleLogin(dto: { idToken: string; role?: 'CANDIDAT' | 'FORMATEUR' }) {
    const profile = await this.verifyGoogleToken(dto.idToken);
    const email = profile.email.trim().toLowerCase();
    let user = await this.users.findOne({ where: { email } });
    if (!user) {
      const passwordHash = await bcrypt.hash(randomPassword(), 12);
      user = await this.dataSource.transaction(async (manager) => {
        const utilisateur = await manager.save(manager.create(Utilisateur, {
          prenom: profile.given_name || profile.name?.split(' ')[0] || 'Google',
          nom: profile.family_name || profile.name?.split(' ').slice(1).join(' ') || 'User',
          email,
          motDePasse: passwordHash,
          role: dto.role || 'CANDIDAT',
          avatar: profile.picture || null,
          langue: 'fr',
          emailVerifie: true,
          actif: true,
          xp: 0,
          streakJours: 0,
        }));
        if (utilisateur.role === 'FORMATEUR') await manager.save(manager.create(Formateur, { utilisateurId: utilisateur.id, statut: 'EN_ATTENTE' }));
        else await manager.save(manager.create(Candidat, { utilisateurId: utilisateur.id }));
        return utilisateur;
      });
    }
    const googlePatch: Partial<Utilisateur> = {};
    if (!user.emailVerifie) googlePatch.emailVerifie = true;
    if (profile.picture && user.avatar !== profile.picture) googlePatch.avatar = profile.picture;
    if (Object.keys(googlePatch).length) {
      await this.users.update(user.id, googlePatch);
      user = { ...user, ...googlePatch };
    }
    return this.createSession(user, 'user');
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.motDePasse')
      .where('user.email = :email', { email })
      .getOne();

    if (user) {
      try {
        await this.assertPassword(dto.motDePasse, user.motDePasse);
      } catch (error) {
        await this.activityLogs.record({ utilisateurId: user.id, actorRole: user.role, action: 'failed_login', metadata: { email } });
        throw error;
      }
      if (!user.actif) throw new UnauthorizedException('This account is disabled.');
      if (user.role === 'FORMATEUR') {
        const trainer = await this.dataSource.getRepository(Formateur).findOne({ where: { utilisateurId: user.id } });
        if (trainer?.statut !== 'VALIDE') {
          throw new UnauthorizedException('Your trainer application is waiting for admin approval.');
        }
      }
      return this.createSession(user, 'user');
    }

    const admin = await this.admins
      .createQueryBuilder('admin')
      .addSelect('admin.motDePasse')
      .where('admin.email = :email', { email })
      .getOne();

    if (admin) {
      try {
        await this.assertPassword(dto.motDePasse, admin.motDePasse);
      } catch (error) {
        await this.activityLogs.record({ utilisateurId: admin.id, actorRole: 'ADMIN', action: 'failed_login', metadata: { email } });
        throw error;
      }
      if (!admin.actif) throw new UnauthorizedException('This admin account is disabled.');
      return this.createSession(admin, 'admin');
    }

    await this.activityLogs.record({ actorRole: 'GUEST', action: 'failed_login', metadata: { email, reason: 'unknown_account' } });
    throw new UnauthorizedException('Invalid email or password.');
  }

  async refresh(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync<AuthPayload>(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'change-refresh-secret',
      });

      if (payload.kind !== 'user') throw new UnauthorizedException('Invalid refresh token.');

      const user = await this.users
        .createQueryBuilder('user')
        .addSelect('user.refreshToken')
        .where('user.id = :id', { id: payload.sub })
        .getOne();
      if (!user?.refreshToken) throw new UnauthorizedException('Invalid refresh token.');

      const valid = await bcrypt.compare(refreshToken, user.refreshToken);
      if (!valid) throw new UnauthorizedException('Invalid refresh token.');

      return this.createSession(user, 'user');
    } catch {
      throw new UnauthorizedException('Invalid refresh token.');
    }
  }

  async pendingTrainers() {
    const trainers = await this.dataSource.getRepository(Formateur).find({
      where: { statut: 'EN_ATTENTE' },
      relations: { utilisateur: true },
      order: { createdAt: 'DESC' },
    });
    return trainers.map((trainer) => ({
      id: trainer.id,
      userId: trainer.utilisateurId,
      prenom: trainer.utilisateur.prenom,
      nom: trainer.utilisateur.nom,
      email: trainer.utilisateur.email,
      specialite: trainer.specialite,
      statut: trainer.statut,
      createdAt: trainer.createdAt.toISOString(),
    }));
  }

  async updateTrainerStatus(userId: string, statut: 'VALIDE' | 'REJETE', adminId?: string) {
    const trainer = await this.dataSource.getRepository(Formateur).findOne({ where: { utilisateurId: userId } });
    if (!trainer) throw new UnauthorizedException('Trainer application not found.');
    await this.dataSource.getRepository(Formateur).update(trainer.id, { statut });
    if (statut === 'REJETE') await this.users.update(userId, { actif: false });
    if (statut === 'VALIDE') await this.users.update(userId, { actif: true });
    await this.activityLogs.record({
      utilisateurId: adminId || null,
      actorRole: 'ADMIN',
      action: statut === 'VALIDE' ? 'trainer_approval' : 'trainer_rejection',
      metadata: { trainerUserId: userId, trainerId: trainer.id, statut },
    });
    return { userId, statut };
  }

  async adminUsers(query: any) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 10)));
    const roleInput = String(query.role || '').trim().toUpperCase();
    const role = roleInput === 'CANDIDATE' ? 'CANDIDAT' : roleInput === 'TRAINER' ? 'FORMATEUR' : roleInput;
    const status = String(query.status || '').trim().toLowerCase();
    const search = String(query.search || '').trim();

    const userQb = this.users.createQueryBuilder('user')
      .leftJoinAndSelect('user.formateur', 'formateur');
    if (role && role !== 'ALL' && role !== 'ADMIN') userQb.andWhere('user.role = :role', { role });
    if (status === 'active') userQb.andWhere('user.actif = :active', { active: true });
    if (status === 'banned' || status === 'disabled') userQb.andWhere('user.actif = :active', { active: false });
    if (status === 'pending') userQb.andWhere('formateur.statut = :pending', { pending: 'EN_ATTENTE' });
    if (search) userQb.andWhere('(user.prenom LIKE :q OR user.nom LIKE :q OR user.email LIKE :q)', { q: `%${search}%` });
    const users = (role === 'ADMIN') ? [] : await userQb.getMany();

    const adminQb = this.admins.createQueryBuilder('admin');
    if (status === 'active') adminQb.andWhere('admin.actif = :active', { active: true });
    if (status === 'banned' || status === 'disabled') adminQb.andWhere('admin.actif = :active', { active: false });
    if (search) adminQb.andWhere('(admin.prenom LIKE :q OR admin.nom LIKE :q OR admin.email LIKE :q)', { q: `%${search}%` });
    const admins = (role && role !== 'ADMIN' && role !== 'ALL') ? [] : await adminQb.getMany();

    const rows = [
      ...users.map((user) => ({
        id: user.id,
        name: `${user.prenom} ${user.nom}`.trim(),
        email: user.email,
        role: user.role === 'FORMATEUR' ? 'Trainer' : 'Candidate',
        status: !user.actif ? 'Banned' : user.role === 'FORMATEUR' && user.formateur?.statut === 'EN_ATTENTE' ? 'Pending' : 'Active',
        xp: user.xp,
        joined: user.createdAt,
      })),
      ...admins.map((admin) => ({
        id: admin.id,
        name: `${admin.prenom} ${admin.nom}`.trim(),
        email: admin.email,
        role: 'Admin',
        status: admin.actif ? 'Active' : 'Banned',
        xp: 0,
        joined: admin.createdAt,
      })),
    ].sort((a, b) => new Date(b.joined).getTime() - new Date(a.joined).getTime());
    const total = rows.length;
    const data = rows.slice((page - 1) * limit, page * limit);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateProfile(userId: string, dto: Partial<Pick<Utilisateur, 'prenom' | 'nom' | 'bio' | 'avatar' | 'langue' | 'niveauExperience'>>) {
    const allowed: Partial<Utilisateur> = {};
    if (dto.prenom !== undefined) allowed.prenom = String(dto.prenom).trim();
    if (dto.nom !== undefined) allowed.nom = String(dto.nom).trim();
    if (dto.bio !== undefined) allowed.bio = dto.bio;
    if ((dto as any).avatarUrl !== undefined) allowed.avatar = String((dto as any).avatarUrl);
    if (dto.avatar !== undefined) allowed.avatar = dto.avatar;
    if (dto.langue !== undefined) allowed.langue = dto.langue;
    if (dto.niveauExperience !== undefined) allowed.niveauExperience = dto.niveauExperience;
    await this.users.update(userId, allowed);
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found.');
    return this.toClientUser(user, user.role);
  }

  private async assertPassword(candidate: string, hash: string) {
    const ok = await bcrypt.compare(candidate, hash);
    if (!ok) throw new UnauthorizedException('Invalid email or password.');
  }

  private async verifyGoogleToken(idToken: string) {
    if (!idToken) throw new BadRequestException('Missing Google identity token.');
    let response: Response;
    try {
      response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    } catch {
      throw new UnauthorizedException('Could not verify Google token. Check backend internet access.');
    }
    if (!response.ok) throw new UnauthorizedException('Invalid Google identity token.');
    const profile = await response.json() as any;
    const expectedAudience = this.configService.get<string>('GOOGLE_CLIENT_ID');
    if (expectedAudience && expectedAudience !== 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com' && profile.aud !== expectedAudience) {
      throw new UnauthorizedException('Google token audience does not match this application.');
    }
    if (profile.email_verified !== 'true' && profile.email_verified !== true) throw new UnauthorizedException('Google email is not verified.');
    if (!profile.email) throw new UnauthorizedException('Google account did not provide an email.');
    return profile as { email: string; given_name?: string; family_name?: string; name?: string; picture?: string };
  }

  private async createSession(entity: Utilisateur | Administrateur, kind: 'user' | 'admin') {
    const role = kind === 'admin' ? 'ADMIN' : (entity as Utilisateur).role;
    const payload: AuthPayload = { sub: entity.id, email: entity.email, role, kind };
    const accessToken = await this.jwtService.signAsync(payload);
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'change-refresh-secret',
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES') || '7d',
    });

    if (kind === 'user') {
      await this.users.update(entity.id, { refreshToken: await bcrypt.hash(refreshToken, 12) });
    }

    return {
      accessToken,
      refreshToken,
      user: this.toClientUser(entity, role),
    };
  }

  private toClientUser(entity: Utilisateur | Administrateur, role: 'CANDIDAT' | 'FORMATEUR' | 'ADMIN') {
    return {
      id: entity.id,
      prenom: entity.prenom,
      nom: entity.nom,
      email: entity.email,
      role,
      avatar: 'avatar' in entity ? entity.avatar : undefined,
      avatarUrl: 'avatar' in entity ? entity.avatar : undefined,
      langue: 'langue' in entity ? entity.langue : 'fr',
      bio: 'bio' in entity ? entity.bio : undefined,
      niveauExperience: 'niveauExperience' in entity ? entity.niveauExperience : 'DEBUTANT',
      emailVerifie: 'emailVerifie' in entity ? entity.emailVerifie : true,
      actif: entity.actif,
      xp: 'xp' in entity ? entity.xp : 0,
      niveau: 'Beginner',
      streakJours: 'streakJours' in entity ? entity.streakJours : 0,
      createdAt: entity.createdAt.toISOString(),
    };
  }
}

function randomPassword(): string {
  return `Google-${Math.random().toString(36).slice(2)}-${Date.now()}`;
}
