import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { ExportService } from '../../../core/services/export.service';
import { MessageService } from '../../../core/services/message.service';
import { AdminService } from '../../../core/services/admin.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({ selector:'app-admin-users', standalone:true, imports:[CommonModule,FormsModule,IconComponent], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-5">
    <div><h1 class="font-display text-3xl font-bold mb-1">Users Management</h1><p class="text-[var(--text-secondary)]">{{totalCount()}} total users across all roles</p></div>
    <button (click)="exportUsers()" class="btn btn-primary btn-sm"><app-icon name="send" [size]="15"></app-icon>Export CSV</button>
  </div>

  <div class="glass-card-elevated p-4 mb-6">
    <div class="grid sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto] gap-3 items-end">
      <div class="form-group mb-0"><label class="form-label">Search</label><div class="relative"><app-icon name="search" [size]="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"></app-icon><input [ngModel]="search()" (ngModelChange)="setSearch($event)" placeholder="Name or email" class="form-input py-2 text-sm w-full pl-9"/></div></div>
      <div class="form-group mb-0"><label class="form-label">Role</label><select [ngModel]="roleFilter()" (ngModelChange)="setRoleFilter($event)" class="form-input form-select py-2 text-sm w-full"><option value="">All roles</option><option>Candidate</option><option>Trainer</option><option>Admin</option></select></div>
      <div class="form-group mb-0"><label class="form-label">Status</label><select [ngModel]="statusFilter()" (ngModelChange)="setStatusFilter($event)" class="form-input form-select py-2 text-sm w-full"><option value="">All status</option><option>Active</option><option>Pending</option><option>Banned</option><option>Rejected</option></select></div>
      <div class="form-group mb-0"><label class="form-label">Sort</label><select [ngModel]="sortBy()" (ngModelChange)="setSortBy($event)" class="form-input form-select py-2 text-sm w-full"><option value="joined">Newest</option><option value="name">Name</option><option value="xp">XP</option><option value="courses">Courses</option></select></div>
      <button (click)="clearFilters()" class="btn btn-ghost btn-sm h-10"><app-icon name="x" [size]="14"></app-icon>Clear</button>
    </div>
    <div class="flex flex-wrap gap-2 mt-3">
      @if(search()){<span class="badge badge-cyan text-xs">Search: {{search()}}</span>}
      @if(roleFilter()){<span class="badge badge-violet text-xs">{{roleFilter()}}</span>}
      @if(statusFilter()){<span class="badge badge-amber text-xs">{{statusFilter()}}</span>}
      <span class="text-xs ml-auto self-center text-[var(--text-muted)]">{{totalCount()}} matching users / {{totalPages()}} page(s)</span>
    </div>
  </div>

  <div class="glass-card-elevated overflow-hidden">
    <div class="overflow-x-auto">
      <table class="data-table">
        <thead><tr><th>User</th><th>Role</th><th>XP</th><th>Courses</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
        <tbody>@for(u of pagedUsers();track u.id){<tr>
          <td><div class="flex items-center gap-3"><div class="avatar avatar-sm text-xs font-bold flex-shrink-0" [style.background]="u.gradient" style="color:#fff">{{u.initials}}</div><div><div class="font-semibold text-sm text-[var(--text-primary)]">{{u.name}}</div><div class="text-xs text-[var(--text-muted)]">{{u.email}}</div></div></div></td>
          <td><span class="badge text-xs" [class]="u.role==='Candidate'?'badge-cyan':'badge-violet'">{{u.role}}</span></td>
          <td class="text-sm">{{u.xp}} XP</td><td class="text-sm">{{u.courses}}</td>
          <td><span class="badge text-xs" [class]="u.status==='Active'?'badge-emerald':u.status==='Pending'?'badge-amber':'badge-rose'">{{u.status}}</span></td>
          <td class="text-xs text-[var(--text-muted)]">{{u.joined}}</td>
          <td><div class="flex gap-1.5 flex-wrap"><button (click)="viewUser.set(u)" class="w-8 h-8 inline-flex items-center justify-center rounded-lg border" style="background:var(--bg-glass);border-color:var(--border-subtle);color:var(--text-secondary)" title="View user"><app-icon name="user" [size]="14"></app-icon></button><button (click)="openMessage(u)" class="w-8 h-8 inline-flex items-center justify-center rounded-lg border" style="background:var(--bg-glass);border-color:var(--border-subtle);color:var(--text-secondary)" title="Message user"><app-icon name="message" [size]="14"></app-icon></button><button (click)="toggleBan(u)" class="w-8 h-8 inline-flex items-center justify-center rounded-lg border" [style.background]="u.status==='Banned'?'rgba(16,185,129,0.1)':'rgba(244,63,94,0.1)'" [style.color]="u.status==='Banned'?'#34d399':'#fb7185'" [style.border-color]="u.status==='Banned'?'rgba(16,185,129,0.3)':'rgba(244,63,94,0.3)'" [title]="u.status==='Banned'?'Unban user':'Ban user'"><app-icon [name]="u.status==='Banned'?'check':'x'" [size]="14"></app-icon></button></div></td>
        </tr>}</tbody>
      </table>
    </div>
    <div class="flex items-center justify-between p-4 border-t" style="border-color:var(--border-subtle)">
      <span class="text-xs" style="color:var(--text-muted)">Page {{page()}} of {{totalPages()}}</span>
      <div class="flex gap-2"><button (click)="prevPage()" class="btn btn-ghost btn-sm" [disabled]="page()===1">Prev</button><button (click)="nextPage()" class="btn btn-ghost btn-sm" [disabled]="page()===totalPages()">Next</button></div>
    </div>
  </div>

  @if(viewUser()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.72)">
      <div class="glass-card-elevated p-6 w-full max-w-lg">
        <div class="flex items-center justify-between mb-5"><h2 class="font-display text-xl font-bold">{{viewUser()!.name}}</h2><button (click)="viewUser.set(null)" class="btn btn-ghost btn-sm">Close</button></div>
        <div class="grid grid-cols-2 gap-3 text-sm">
          <div><span style="color:var(--text-muted)">Email</span><div>{{viewUser()!.email}}</div></div>
          <div><span style="color:var(--text-muted)">Role</span><div>{{viewUser()!.role}}</div></div>
          <div><span style="color:var(--text-muted)">Courses</span><div>{{viewUser()!.courses}}</div></div>
          <div><span style="color:var(--text-muted)">XP</span><div>{{viewUser()!.xp}}</div></div>
          <div><span style="color:var(--text-muted)">Certificates</span><div>{{viewUser()!.certificates}}</div></div>
          <div><span style="color:var(--text-muted)">Messages</span><div>{{viewUser()!.messages}}</div></div>
        </div>
      </div>
    </div>
  }

  @if(messageUser()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.72)">
      <div class="glass-card-elevated p-6 w-full max-w-lg">
        <h2 class="font-display text-xl font-bold mb-2">Message {{messageUser()!.name}}</h2>
        <textarea [(ngModel)]="messageText" class="form-input w-full mb-4" rows="4" placeholder="Write a message..."></textarea>
        <div class="flex gap-3"><button (click)="sendMessage()" class="btn btn-primary flex-1" [disabled]="!messageText.trim()"><app-icon name="send" [size]="16"></app-icon>Send</button><button (click)="messageUser.set(null)" class="btn btn-ghost flex-1">Cancel</button></div>
      </div>
    </div>
  }
</div>`})
export class AdminUsersComponent implements OnInit {
  private exportService = inject(ExportService);
  private messageService = inject(MessageService);
  private adminService = inject(AdminService);
  search=signal(''); roleFilter=signal(''); statusFilter=signal(''); sortBy=signal('joined'); page=signal(1); pageSize=4;
  totalCount = signal(0);
  serverTotalPages = signal(1);
  backendMode = signal(false);
  viewUser = signal<any | null>(null);
  messageUser = signal<any | null>(null);
  messageText = '';
  users = signal<any[]>(this.loadUsers());
  filtered = computed(()=>this.users()
    .filter(u=>(!this.search()||`${u.name} ${u.email}`.toLowerCase().includes(this.search().trim().toLowerCase()))
      &&(!this.roleFilter()||this.roleKey(u.role)===this.roleKey(this.roleFilter()))
      &&(!this.statusFilter()||this.statusKey(u.status)===this.statusKey(this.statusFilter())))
    .sort((a,b)=>this.compareUsers(a,b)));
  totalPages = computed(()=>this.backendMode() ? this.serverTotalPages() : Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));
  pagedUsers = computed(()=>this.backendMode() ? this.users() : this.filtered().slice((this.page()-1)*this.pageSize, this.page()*this.pageSize));

  ngOnInit(): void {
    this.totalCount.set(this.filtered().length);
    this.loadServerUsers();
  }

  toggleBan(u:any){ u.status=u.status==='Banned'?'Active':'Banned'; this.persist(); }
  resetPage(){ this.page.set(1); this.loadServerUsers(); }
  setSearch(value: string){ this.search.set(value || ''); this.resetPage(); }
  setRoleFilter(value: string){ this.roleFilter.set(value || ''); this.resetPage(); }
  setStatusFilter(value: string){ this.statusFilter.set(value || ''); this.resetPage(); }
  setSortBy(value: string){ this.sortBy.set(value || 'joined'); this.resetPage(); }
  clearFilters(){ this.search.set(''); this.roleFilter.set(''); this.statusFilter.set(''); this.sortBy.set('joined'); this.resetPage(); }
  prevPage(){ this.page.set(Math.max(1, this.page()-1)); this.loadServerUsers(); }
  nextPage(){ this.page.set(Math.min(this.totalPages(), this.page()+1)); this.loadServerUsers(); }
  exportUsers(){
    this.exportService.csv('formini-users.csv', this.filtered().map((u)=>({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      xp: u.xp,
      courses: u.courses,
      certificates: u.certificates,
      messages: u.messages,
      joined: u.joined,
    })));
  }
  openMessage(u:any){ this.messageUser.set(u); this.messageText=''; }
  sendMessage(){ const u=this.messageUser(); if(!u) return; this.messageService.sendMessage('admin', this.messageService.contactIdForUser(u), this.messageText.trim()).subscribe(); u.messages=(u.messages||0)+1; this.persist(); this.messageUser.set(null); }
  private compareUsers(a:any,b:any){
    if(this.sortBy()==='name') return a.name.localeCompare(b.name);
    if(this.sortBy()==='xp') return b.xp-a.xp;
    if(this.sortBy()==='courses') return b.courses-a.courses;
    return String(b.joined).localeCompare(String(a.joined));
  }
  private normalize(value: string): string {
    return String(value || '').trim().toLowerCase();
  }
  private roleKey(value: string): string {
    const role = this.normalize(value);
    if (role === 'candidat') return 'candidate';
    if (role === 'formateur') return 'trainer';
    return role;
  }
  private statusKey(value: string): string {
    const status = this.normalize(value);
    if (status === 'en_attente') return 'pending';
    if (status === 'valide') return 'active';
    if (status === 'rejete') return 'rejected';
    return status;
  }
  private persist(){ this.users.set([...this.users()]); localStorage.setItem('admin_users', JSON.stringify(this.users())); }
  private loadServerUsers(): void {
    const token = localStorage.getItem('accessToken') || '';
    if (!token || token.startsWith('demo-token') || token.startsWith('local-token')) {
      this.backendMode.set(false);
      this.totalCount.set(this.filtered().length);
      return;
    }
    this.adminService.users({
      page: this.page(),
      limit: this.pageSize,
      search: this.search(),
      role: this.roleFilter(),
      status: this.statusFilter(),
      sort: this.sortBy(),
    }).pipe(catchError(() => of(null))).subscribe((result) => {
      if (!result) {
        this.backendMode.set(false);
        this.totalCount.set(this.filtered().length);
        return;
      }
      this.backendMode.set(true);
      this.users.set(result.data.map((u: any) => ({
        ...u,
        initials: this.initials(u.name, u.email),
        gradient: u.role === 'Admin' ? 'linear-gradient(135deg,#f43f5e,#be123c)' : u.role === 'Trainer' ? 'linear-gradient(135deg,#0891b2,#00e5ff)' : 'linear-gradient(135deg,#7c3aed,#00e5ff)',
        courses: u.courses || 0,
        certificates: u.certificates || 0,
        messages: u.messages || 0,
        joined: this.formatJoined(u.joined),
      })));
      this.totalCount.set(result.total);
      this.serverTotalPages.set(Math.max(1, result.totalPages));
    });
  }
  private initials(name: string, email?: string): string {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return (parts[0]?.slice(0, 2) || email?.slice(0, 2) || 'U').toUpperCase();
  }
  private formatJoined(value: string): string {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  private loadUsers(){
    const seed=[
      {id:1,name:'Sara Aissaoui',email:'sara@ex.com',initials:'SA',gradient:'linear-gradient(135deg,#7c3aed,#00e5ff)',role:'Candidate',xp:840,courses:6,status:'Active',joined:'Jan 10, 2026',certificates:2,messages:1},
      {id:2,name:'Karim Mansouri',email:'karim@ex.com',initials:'KM',gradient:'linear-gradient(135deg,#0891b2,#00e5ff)',role:'Trainer',xp:12400,courses:6,status:'Active',joined:'Dec 1, 2025',certificates:0,messages:4},
      {id:3,name:'Youssef Belhaj',email:'youssef@ex.com',initials:'YB',gradient:'linear-gradient(135deg,#15803d,#4ade80)',role:'Candidate',xp:1200,courses:4,status:'Active',joined:'Jan 15, 2026',certificates:1,messages:0},
      {id:4,name:'Ahmed Hamdi',email:'ahmed@ex.com',initials:'AH',gradient:'linear-gradient(135deg,#7c3aed,#a855f7)',role:'Trainer',xp:0,courses:0,status:'Pending',joined:'May 18, 2026',certificates:0,messages:0},
      {id:5,name:'Nadia Benali',email:'nadia@ex.com',initials:'NB',gradient:'linear-gradient(135deg,#c2410c,#f97316)',role:'Candidate',xp:3200,courses:8,status:'Active',joined:'Feb 2, 2026',certificates:3,messages:2},
      {id:6,name:'Spam User',email:'spam@ex.com',initials:'SU',gradient:'linear-gradient(135deg,#4b5563,#6b7280)',role:'Candidate',xp:0,courses:0,status:'Banned',joined:'Mar 5, 2026',certificates:0,messages:0},
    ];
    try {
      const stored = JSON.parse(localStorage.getItem('admin_users') || 'null') || seed;
      const local = JSON.parse(localStorage.getItem('formini_users') || '[]').map((u:any)=>({
        id:u.id,
        name:`${u.prenom || ''} ${u.nom || ''}`.trim() || u.email,
        email:u.email,
        initials:`${(u.prenom || u.email || 'U')[0]}${(u.nom || '')[0] || ''}`.toUpperCase(),
        gradient:'linear-gradient(135deg,#7c3aed,#00e5ff)',
        role:u.role === 'FORMATEUR' ? 'Trainer' : 'Candidate',
        xp:u.xp || 0,
        courses:0,
        status:u.status || (u.statut === 'EN_ATTENTE' ? 'Pending' : u.statut === 'REJETE' ? 'Rejected' : 'Active'),
        joined:'Just now',
        certificates:0,
        messages:0,
      }));
      const map = new Map<string, any>();
      [...stored, ...local].forEach((u:any)=>map.set(String(u.id || u.email), u));
      return [...map.values()];
    } catch { return seed; }
  }
}
