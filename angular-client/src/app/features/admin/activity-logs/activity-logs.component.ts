import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { ActivityLogRow, AdminService } from '../../../core/services/admin.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-admin-activity-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-6">
    <div>
      <h1 class="font-display text-3xl font-bold mb-1">Activity Logs</h1>
      <p class="text-[var(--text-secondary)]">Registrations, payments, message deletions, approvals, and failed logins.</p>
    </div>
    <button type="button" (click)="load()" class="btn btn-primary btn-sm"><app-icon name="refresh" [size]="15"></app-icon>Refresh</button>
  </div>

  <div class="glass-card-elevated p-4 mb-6">
    <div class="grid sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto] gap-3 items-end">
      <div class="form-group mb-0"><label class="form-label">Search</label><input [(ngModel)]="search" class="form-input py-2 text-sm" placeholder="Message id, email, action..." (keyup.enter)="resetAndLoad()"/></div>
      <div class="form-group mb-0"><label class="form-label">Action</label><select [(ngModel)]="action" class="form-input form-select py-2 text-sm"><option value="">All actions</option><option value="registration">Registration</option><option value="payment">Payment</option><option value="deleted_message">Deleted messages</option><option value="trainer_approval">Trainer approvals</option><option value="trainer_rejection">Trainer rejections</option><option value="failed_login">Failed logins</option><option value="support_ticket">Support tickets</option></select></div>
      <div class="form-group mb-0"><label class="form-label">Role</label><select [(ngModel)]="role" class="form-input form-select py-2 text-sm"><option value="">All roles</option><option>ADMIN</option><option>USER</option><option>GUEST</option><option>CANDIDAT</option><option>FORMATEUR</option><option>SYSTEM</option></select></div>
      <div class="flex gap-2">
        <button type="button" (click)="resetAndLoad()" class="btn btn-ghost btn-sm h-10"><app-icon name="search" [size]="14"></app-icon>Apply</button>
        <button type="button" (click)="clearFilters()" class="btn btn-ghost btn-sm h-10" [disabled]="!search && !action && !role"><app-icon name="x" [size]="14"></app-icon>Clear</button>
      </div>
    </div>
  </div>

  <div class="glass-card-elevated overflow-hidden">
    <div class="overflow-x-auto">
      <table class="data-table">
        <thead><tr><th>Action</th><th>Actor</th><th>Metadata</th><th>When</th></tr></thead>
        <tbody>
          @for(log of logs(); track log.id) {
            <tr>
              <td><span class="badge text-xs" [class]="badgeClass(log.action)">{{label(log.action)}}</span></td>
              <td><div class="text-sm font-semibold">{{log.actorRole}}</div><div class="text-xs text-[var(--text-muted)]">{{log.utilisateurId || 'system'}}</div></td>
              <td><code class="text-xs whitespace-pre-wrap">{{metadata(log)}}</code></td>
              <td class="text-xs text-[var(--text-muted)]">{{date(log.createdAt)}}</td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="text-center py-8 text-[var(--text-muted)]">{{error() || 'No activity logs found.'}}</td></tr>
          }
        </tbody>
      </table>
    </div>
    <div class="flex items-center justify-between p-4 border-t" style="border-color:var(--border-subtle)">
      <span class="text-xs text-[var(--text-muted)]">Page {{page()}} of {{totalPages()}} - {{total()}} events</span>
      <div class="flex gap-2"><button (click)="prev()" class="btn btn-ghost btn-sm" [disabled]="page()===1">Prev</button><button (click)="next()" class="btn btn-ghost btn-sm" [disabled]="page()===totalPages()">Next</button></div>
    </div>
  </div>
</div>
  `,
})
export class AdminActivityLogsComponent implements OnInit {
  private admin = inject(AdminService);
  logs = signal<ActivityLogRow[]>([]);
  page = signal(1);
  total = signal(0);
  totalPages = signal(1);
  search = '';
  action = '';
  role = '';
  error = signal('');

  ngOnInit(): void { this.load(); }

  resetAndLoad(): void { this.page.set(1); this.load(); }
  clearFilters(): void { this.search = ''; this.action = ''; this.role = ''; this.resetAndLoad(); }
  prev(): void { this.page.set(Math.max(1, this.page() - 1)); this.load(); }
  next(): void { this.page.set(Math.min(this.totalPages(), this.page() + 1)); this.load(); }

  load(): void {
    this.error.set('');
    this.admin.activityLogs({ page: this.page(), limit: 12, search: this.search, action: this.action, role: this.role })
      .pipe(catchError(() => {
        this.error.set('Showing local demo logs. Restart the backend to load database activity.');
        return of(this.localLogs());
      }))
      .subscribe((result) => {
        this.logs.set(result.data);
        this.total.set(result.total);
        this.totalPages.set(Math.max(1, result.totalPages));
      });
  }

  label(action: string): string { return action.replace(/_/g, ' '); }
  metadata(log: ActivityLogRow): string { return JSON.stringify(log.metadata || {}, null, 2); }
  date(value: string): string { return new Date(value).toLocaleString(); }
  badgeClass(action: string): string {
    if (action.includes('failed')) return 'badge-rose';
    if (action.includes('payment')) return 'badge-emerald';
    if (action.includes('approval')) return 'badge-cyan';
    if (action.includes('deleted')) return 'badge-amber';
    return 'badge-violet';
  }

  private localLogs(): { data: ActivityLogRow[]; total: number; page: number; limit: number; totalPages: number } {
    const now = Date.now();
    const rows: ActivityLogRow[] = [
      { id:'demo-log-1', actorRole:'ADMIN', utilisateurId:'admin@formini.com', action:'category_deleted', metadata:{ category:'Architecture', mode:'local fallback' }, createdAt:new Date(now - 1000 * 60 * 4).toISOString() },
      { id:'demo-log-2', actorRole:'GUEST', utilisateurId:null, action:'failed_login', metadata:{ email:'wrong-admin@formini.com', reason:'Invalid administrator credentials' }, ipAddress:'127.0.0.1', createdAt:new Date(now - 1000 * 60 * 12).toISOString() },
      { id:'demo-log-3', actorRole:'CANDIDAT', utilisateurId:'student@example.com', action:'payment', metadata:{ course:'Machine Learning A-Z', amount:49, provider:'simulated' }, createdAt:new Date(now - 1000 * 60 * 35).toISOString() },
      { id:'demo-log-4', actorRole:'ADMIN', utilisateurId:'admin@formini.com', action:'trainer_approval', metadata:{ trainer:'Ahmed Hamdi', status:'VALIDE' }, createdAt:new Date(now - 1000 * 60 * 80).toISOString() },
      { id:'demo-log-5', actorRole:'FORMATEUR', utilisateurId:'trainer@example.com', action:'support_ticket', metadata:{ subject:'Video upload issue', priority:'medium' }, createdAt:new Date(now - 1000 * 60 * 120).toISOString() },
    ];
    const term = this.search.trim().toLowerCase();
    const filtered = rows.filter((log) =>
      (!this.action || log.action === this.action) &&
      (!this.role || log.actorRole === this.role) &&
      (!term || `${log.action} ${log.actorRole} ${log.utilisateurId || ''} ${JSON.stringify(log.metadata || {})}`.toLowerCase().includes(term))
    );
    return { data: filtered, total: filtered.length, page: 1, limit: 12, totalPages: 1 };
  }
}
