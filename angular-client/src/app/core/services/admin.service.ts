import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface AdminPagedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: 'Candidate' | 'Trainer' | 'Admin' | string;
  status: 'Active' | 'Pending' | 'Banned' | 'Rejected' | string;
  xp: number;
  joined: string;
}

export interface ActivityLogRow {
  id: string;
  utilisateurId?: string | null;
  actorRole: string;
  action: string;
  metadata?: Record<string, any> | null;
  ipAddress?: string | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService extends ApiService {
  users(params: Record<string, any>): Observable<AdminPagedResult<AdminUserRow>> {
    return this.get<any>('/auth/admin/users', params).pipe(map((response) => response.data));
  }

  activityLogs(params: Record<string, any>): Observable<AdminPagedResult<ActivityLogRow>> {
    return this.get<any>('/admin/activity-logs', params).pipe(map((response) => response.data));
  }
}
