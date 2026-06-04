import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PendingApproval {
  id: string;
  userId?: string;
  name: string;
  email?: string;
  init: string;
  gradient: string;
  type: 'Trainer application' | 'New course';
  sub: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class ApprovalService {
  private readonly http = inject(HttpClient);
  private readonly approvalsKey = 'admin_approvals';
  private readonly usersKey = 'admin_users';
  private readonly localUsersKey = 'formini_users';
  private _version = signal(0);
  version = this._version.asReadonly();

  getApprovals(): PendingApproval[] {
    const stored = this.read<PendingApproval[]>(this.approvalsKey, []);
    const dynamic = this.pendingTrainerUsers().map((user) => this.toApproval(user));
    return this.dedupe([...stored, ...dynamic]);
  }

  fetchBackendApprovals() {
    return this.http.get<any>(`${environment.apiUrl}/auth/admin/pending-trainers`).pipe(
      map((res) => (res?.data || []).map((trainer: any) => this.toApproval({
        id: trainer.userId,
        prenom: trainer.prenom,
        nom: trainer.nom,
        email: trainer.email,
        specialite: trainer.specialite,
        statut: trainer.statut,
        createdAt: trainer.createdAt,
      }))),
      tap((items: PendingApproval[]) => {
        this.write(this.approvalsKey, this.dedupe([...items, ...this.getApprovals()]));
        this.bump();
      }),
      catchError(() => of([])),
    );
  }

  addTrainerApplication(user: any, details: any = {}): void {
    const normalized = {
      ...user,
      role: 'FORMATEUR',
      specialite: details.specialite || user.specialite || 'Trainer application',
      statut: 'EN_ATTENTE',
      status: 'Pending',
    };
    this.upsertLocalUser(normalized);
    this.upsertAdminUser(normalized);

    const approvals = this.getApprovals();
    const approval = this.toApproval(normalized);
    this.write(this.approvalsKey, this.dedupe([approval, ...approvals]));
    this.bump();
  }

  approve(approval: PendingApproval): void {
    this.updateUserStatus(approval, 'Active', 'VALIDE');
    this.syncBackendStatus(approval, 'VALIDE');
    this.removeApproval(approval.id);
  }

  reject(approval: PendingApproval): void {
    this.updateUserStatus(approval, 'Rejected', 'REJETE');
    this.syncBackendStatus(approval, 'REJETE');
    this.removeApproval(approval.id);
  }

  isTrainerPending(userId?: string | null): boolean {
    if (!userId) return false;
    return this.pendingTrainerUsers().some((user) => user.id === userId);
  }

  private removeApproval(id: string): void {
    this.write(this.approvalsKey, this.getApprovals().filter((approval) => approval.id !== id));
    this.bump();
  }

  private updateUserStatus(approval: PendingApproval, status: string, statut: string): void {
    const update = (users: any[]) => users.map((user) => {
      const matches = user.id === approval.userId || user.email === approval.email;
      return matches ? { ...user, status, statut, actif: status === 'Active' } : user;
    });
    this.write(this.localUsersKey, update(this.read<any[]>(this.localUsersKey, [])));
    this.write(this.usersKey, update(this.read<any[]>(this.usersKey, [])));

    const current = this.read<any | null>('currentUser', null);
    if (current && (current.id === approval.userId || current.email === approval.email)) {
      localStorage.setItem('currentUser', JSON.stringify({ ...current, status, statut, actif: status === 'Active' }));
    }
  }

  private pendingTrainerUsers(): any[] {
    return [...this.read<any[]>(this.localUsersKey, []), ...this.read<any[]>(this.usersKey, [])]
      .filter((user) => this.isTrainer(user) && this.isPending(user));
  }

  private upsertLocalUser(user: any): void {
    const users = this.read<any[]>(this.localUsersKey, []);
    const idx = users.findIndex((item) => item.id === user.id || item.email === user.email);
    if (idx >= 0) users[idx] = { ...users[idx], ...user };
    else users.push(user);
    this.write(this.localUsersKey, users);
  }

  private upsertAdminUser(user: any): void {
    const users = this.read<any[]>(this.usersKey, []);
    const adminUser = {
      id: user.id,
      name: `${user.prenom || user.firstName || ''} ${user.nom || user.lastName || ''}`.trim() || user.name || user.email,
      email: user.email,
      initials: this.initials(user),
      gradient: 'linear-gradient(135deg,#7c3aed,#a855f7)',
      role: 'Trainer',
      xp: user.xp || 0,
      courses: 0,
      status: 'Pending',
      joined: 'Just now',
      certificates: 0,
      messages: 0,
      statut: 'EN_ATTENTE',
      specialite: user.specialite,
    };
    const idx = users.findIndex((item) => item.id === adminUser.id || item.email === adminUser.email);
    if (idx >= 0) users[idx] = { ...users[idx], ...adminUser };
    else users.unshift(adminUser);
    this.write(this.usersKey, users);
  }

  private toApproval(user: any): PendingApproval {
    const name = `${user.prenom || ''} ${user.nom || ''}`.trim() || user.name || user.email || 'Trainer';
    return {
      id: `trainer-${user.id || user.email}`,
      userId: user.id,
      name,
      email: user.email,
      init: this.initials(user),
      gradient: user.gradient || 'linear-gradient(135deg,#7c3aed,#a855f7)',
      type: 'Trainer application',
      sub: user.specialite || 'Awaiting admin review',
      createdAt: user.createdAt || new Date().toISOString(),
    };
  }

  private dedupe(items: PendingApproval[]): PendingApproval[] {
    const map = new Map<string, PendingApproval>();
    items.forEach((item) => map.set(item.id, item));
    return [...map.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  private isTrainer(user: any): boolean {
    return user.role === 'FORMATEUR' || user.role === 'Trainer';
  }

  private isPending(user: any): boolean {
    return user.statut === 'EN_ATTENTE' || user.status === 'Pending';
  }

  private initials(user: any): string {
    const first = user.prenom || user.name?.split(' ')[0] || user.email?.[0] || 'T';
    const last = user.nom || user.name?.split(' ')[1] || '';
    return `${first[0] || 'T'}${last[0] || ''}`.toUpperCase();
  }

  private read<T>(key: string, fallback: T): T {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
  }

  private write(key: string, value: unknown): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  private bump(): void {
    this._version.update((value) => value + 1);
  }

  private syncBackendStatus(approval: PendingApproval, statut: 'VALIDE' | 'REJETE'): void {
    if (!approval.userId) return;
    this.http.patch(`${environment.apiUrl}/auth/admin/trainers/${approval.userId}/status`, { statut })
      .pipe(catchError(() => of(null)))
      .subscribe();
  }
}
