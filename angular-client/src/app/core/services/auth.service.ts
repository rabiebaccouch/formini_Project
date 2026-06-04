import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, AuthResponse, LoginDto, RegisterDto, ApiResponse } from '../models/index';
import { ApprovalService } from './approval.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly approvals = inject(ApprovalService);
  private readonly api = environment.apiUrl;

  private _currentUser = signal<User | null>(this.getUserFromStorage());
  currentUser = this._currentUser.asReadonly();
  private _isLoading = signal(false);
  isLoading = this._isLoading.asReadonly();

  get isAuthenticated(): boolean { return !!this.getAccessToken() && !!this._currentUser(); }
  get userRole(): string { return this._currentUser()?.role ?? ''; }

  login(dto: LoginDto): Observable<any> {
    this._isLoading.set(true);
    // Real backend call
    return this.http.post<ApiResponse<AuthResponse>>(`${this.api}/auth/login`, dto).pipe(
      tap(res => {
        this._isLoading.set(false);
        if (res?.data) {
          this.saveTokens(res.data.accessToken, res.data.refreshToken);
          this.setCurrentUser(res.data.user);
        }
      }),
      catchError(err => {
        this._isLoading.set(false);
        return throwError(() => err);
      })
    );
  }

  // Offline demo  only used when user explicitly clicks demo button
  loginDemo(role: 'CANDIDAT' | 'FORMATEUR'): void {
    const u: User = role === 'CANDIDAT'
      ? { id:'demo-c-001', prenom:'Ahmed', nom:'Benali', email:'ahmed@formini.com',
          role:'CANDIDAT', langue:'fr', niveauExperience:'INTERMEDIAIRE',
          emailVerifie:true, actif:true, xp:1240, niveau:'Intermediate', streakJours:12, createdAt:new Date().toISOString() }
      : { id:'demo-f-001', prenom:'Sami', nom:'Mansouri', email:'sami@formini.com',
          role:'FORMATEUR', langue:'fr', niveauExperience:'AVANCE',
          emailVerifie:true, actif:true, xp:4500, niveau:'Expert', streakJours:30, createdAt:new Date().toISOString() };
    this._setSession(u, 'demo-token-' + Date.now());
  }

  register(dto: RegisterDto): Observable<any> {
    // Registration is backend-only. Demo accounts are created only through explicit demo actions.
    return this.http.post<ApiResponse<any>>(`${this.api}/auth/register`, dto).pipe(
      tap(res => {
        if (res?.data?.user) {
          this.saveTokens(res.data.accessToken, res.data.refreshToken);
          const user = dto.role === 'FORMATEUR' ? { ...res.data.user, statut: 'EN_ATTENTE', status: 'Pending' } : res.data.user;
          this.setCurrentUser(user);
          if (dto.role === 'FORMATEUR') this.approvals.addTrainerApplication(user, dto);
        }
      }),
      catchError(err => {
        return throwError(() => err);
      })
    );
  }

  // Login against local DB when backend is offline
  loginLocal(email: string, pwd: string): User | null {
    const users = this.getLocalUsers();
    const found = users.find((u: any) => u.email === email && u.motDePasse === pwd);
    if (found) {
      if (found.role === 'FORMATEUR' && found.statut !== 'VALIDE') return null;
      const { motDePasse, ...user } = found;
      this._setSession(user as User, 'local-token-' + Date.now());
      return user as User;
    }
    return null;
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    this._currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  refreshToken(): Observable<ApiResponse<AuthResponse>> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<ApiResponse<AuthResponse>>(`${this.api}/auth/refresh`, { refreshToken }).pipe(
      tap(res => { if (res?.data) this.saveTokens(res.data.accessToken, res.data.refreshToken); })
    );
  }

  forgotPassword(email: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.api}/auth/forgot-password`, { email });
  }

  loginWithGoogle(idToken: string, role: 'CANDIDAT' | 'FORMATEUR' = 'CANDIDAT'): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.api}/auth/google`, { idToken, role }).pipe(
      tap(res => {
        if (res?.data) {
          this.saveTokens(res.data.accessToken, res.data.refreshToken);
          this.setCurrentUser(res.data.user);
        }
      })
    );
  }

  updateCurrentUser(u: Partial<User>): void {
    const curr = this._currentUser();
    if (curr) {
      const updated = { ...curr, ...u };
      this.setCurrentUser(updated);
      // Also update in local DB
      const users = this.getLocalUsers();
      const idx = users.findIndex((x: any) => x.id === curr.id);
      if (idx >= 0) { users[idx] = { ...users[idx], ...u }; localStorage.setItem('formini_users', JSON.stringify(users)); }
    }
  }

  private upsertLocalDirectoryUser(user: User): void {
    const users = this.getLocalUsers();
    const idx = users.findIndex((item: any) => item.id === user.id || item.email === user.email);
    const directoryUser = {
      ...user,
      name: `${user.prenom || ''} ${user.nom || ''}`.trim() || user.email,
      initials: `${user.prenom?.[0] || user.email?.[0] || 'U'}${user.nom?.[0] || ''}`.toUpperCase(),
      status: user.actif ? 'Active' : 'Inactive',
    };
    if (idx >= 0) users[idx] = { ...users[idx], ...directoryUser };
    else users.push(directoryUser);
    localStorage.setItem('formini_users', JSON.stringify(users));
  }

  syncCurrentUserToBackend(u: Partial<User>): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.api}/auth/me`, u).pipe(
      tap((res) => {
        if (res?.data) this.updateCurrentUser(res.data);
      })
    );
  }

  canUseBackendSession(): boolean {
    const token = this.getAccessToken() || '';
    return !!token && !token.startsWith('demo-token') && !token.startsWith('local-token');
  }

  getAccessToken(): string | null { return localStorage.getItem('accessToken'); }
  getRefreshToken(): string | null { return localStorage.getItem('refreshToken'); }

  _setSession(user: User, token: string): void {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('refreshToken', token + '-refresh');
    this.setCurrentUser(user);
  }
  private saveTokens(a: string, r: string): void {
    localStorage.setItem('accessToken', a);
    localStorage.setItem('refreshToken', r);
  }
  private getUserFromStorage(): User | null {
    try { const u = localStorage.getItem('currentUser'); return u ? this.normalizeUser(JSON.parse(u)) : null; } catch { return null; }
  }
  private getLocalUsers(): any[] {
    try { return JSON.parse(localStorage.getItem('formini_users') || '[]'); } catch { return []; }
  }

  private setCurrentUser(user: User): void {
    const normalized = this.normalizeUser(user);
    localStorage.setItem('currentUser', JSON.stringify(normalized));
    this._currentUser.set(normalized);
    this.upsertLocalDirectoryUser(normalized);
  }

  private normalizeUser<T extends Partial<User>>(user: T): T & Partial<User> {
    const avatar = (user as any).avatarUrl || (user as any).avatar || (user as any).picture || '';
    return avatar ? { ...user, avatar, avatarUrl: avatar } : user;
  }
}
