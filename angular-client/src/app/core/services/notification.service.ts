import { Injectable, signal } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { ApiService } from './api.service';
import { Notification, ApiResponse } from '../models/index';
@Injectable({ providedIn: 'root' })
export class NotificationService extends ApiService {
  private _unreadCount = signal(0);
  unreadCount = this._unreadCount.asReadonly();
  private readonly storageKey = 'formini_notifications_read';
  private readonly broadcastKey = 'formini_broadcasts';
  private backendNotifications: any[] = [];
  readonly sampleNotifications = [
    { id: 'n1', type: 'MESSAGE', titre: 'New message', message: 'You have a new reply in Messages.', lien: 'messages' },
    { id: 'n2', type: 'CERTIFICAT', titre: 'Certificate ready', message: 'Your latest certificate can be downloaded.', lien: 'certificats' },
    { id: 'n3', type: 'SYSTEME', titre: 'Course update', message: 'A course you follow has new resources.', lien: 'mes-cours' },
  ];
  constructor() {
    super();
    window.addEventListener('storage', (event) => {
      if (event.key === this.broadcastKey || event.key === this.storageKey) this.refreshUnreadCount();
    });
  }
  getAll(): Observable<ApiResponse<Notification[]>> { return this.get<Notification[]>('/notifications'); }
  markRead(id: string): Observable<ApiResponse<any>> { return this.patch(`/notifications/${id}/read`); }
  markAllRead(): Observable<ApiResponse<any>> { return this.patch('/notifications/tout-lire'); }
  refreshUnreadCount(role = 'all'): void {
    const read = this.readIds();
    const setLocalCount = () => this._unreadCount.set(this.localNotifications(role).filter((n) => !read.includes(n.id) && !n.lue).length);
    setLocalCount();
    if (!this.canUseBackend()) return;
    this.getAll().pipe(catchError(() => of({ success: false, data: [], timestamp: new Date().toISOString() } as ApiResponse<Notification[]>))).subscribe((response) => {
      this.backendNotifications = (response.data || []).map((notification: any) => ({
        ...notification,
        id: String(notification.id),
      }));
      setLocalCount();
    });
  }
  markLocalRead(id: string): void {
    const backendHit = this.backendNotifications.find((notification) => String(notification.id) === String(id));
    if (backendHit && this.canUseBackend()) {
      this.markRead(id).pipe(catchError(() => of(null))).subscribe(() => {
        backendHit.lue = true;
        this.refreshUnreadCount();
      });
    }
    const read = this.readIds();
    if (!read.includes(id)) localStorage.setItem(this.storageKey, JSON.stringify([...read, id]));
    this.refreshUnreadCount();
  }
  markAllLocalRead(): void {
    if (this.canUseBackend()) {
      this.markAllRead().pipe(catchError(() => of(null))).subscribe(() => {
        this.backendNotifications = this.backendNotifications.map((notification) => ({ ...notification, lue: true }));
        this.refreshUnreadCount();
      });
    }
    localStorage.setItem(this.storageKey, JSON.stringify(this.localNotifications('all').map((n) => n.id)));
    this.refreshUnreadCount();
  }
  isLocalRead(id: string): boolean { return this.readIds().includes(id); }
  localNotifications(role = 'all'): any[] {
    return [...this.backendNotifications, ...this.readBroadcasts(role), ...this.sampleNotifications];
  }
  createBroadcast(role: string, message: string): void {
    const broadcasts = this.readBroadcasts('all');
    broadcasts.unshift({
      id: 'broadcast-' + Date.now(),
      type: 'SYSTEME',
      titre: 'Admin broadcast',
      message,
      lien: 'dashboard',
      audience: role,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(this.broadcastKey, JSON.stringify(broadcasts));
    this.refreshUnreadCount(role);
    this.post('/notifications/broadcast', { audience: role, message })
      .pipe(catchError(() => of(null)))
      .subscribe();
  }
  private readIds(): string[] {
    try { return JSON.parse(localStorage.getItem(this.storageKey) || '[]'); } catch { return []; }
  }
  private readBroadcasts(role: string): any[] {
    try {
      const broadcasts = JSON.parse(localStorage.getItem(this.broadcastKey) || '[]');
      return broadcasts.filter((b: any) => this.matchesAudience(b.audience, role));
    } catch { return []; }
  }
  private matchesAudience(audience: string, role: string): boolean {
    if (audience === 'all' || role === 'all') return true;
    if (audience === 'candidates') return role === 'CANDIDAT' || role === 'candidates';
    if (audience === 'trainers') return role === 'FORMATEUR' || role === 'trainers';
    return audience === role;
  }
  private canUseBackend(): boolean {
    const token = localStorage.getItem('accessToken') || '';
    return !!token && !token.startsWith('demo-token') && !token.startsWith('local-token');
  }
}
