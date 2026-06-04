import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExportService } from '../../../core/services/export.service';
import { ApprovalService } from '../../../core/services/approval.service';
import { NotificationService } from '../../../core/services/notification.service';
import { CourseWorkflowService } from '../../../core/services/course-workflow.service';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';

@Component({ selector:'app-admin-dashboard', standalone:true, imports:[RouterLink,CommonModule,FormsModule,CountUpDirective], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-start justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">Platform Overview</h1><div class="flex gap-2 mt-2"><span class="badge badge-rose">{{approvals().length}} pending approvals</span><span class="badge badge-amber">12 support tickets</span></div></div>
    <div class="flex gap-3"><button (click)="exportReport()" class="btn btn-ghost btn-sm">Export report</button><button (click)="showBroadcast.set(true)" class="btn btn-primary btn-sm">Broadcast</button></div>
  </div>
  <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
    @for(s of kpis;track s.l){<div class="stat-card" [style]="'--stat-line:'+s.g"><div class="stat-value text-2xl" [appCountUp]="s.value" [countPrefix]="s.prefix || ''" [countSuffix]="s.suffix || ''" [countDecimals]="s.decimals || 0">{{s.v}}</div><div class="stat-label text-xs">{{s.l}}</div><div class="stat-change up text-xs mt-1">{{s.ch}}</div></div>}
  </div>
  <div class="grid lg:grid-cols-2 gap-6 mb-6">
    <div class="glass-card-elevated p-6">
      <div class="flex items-center justify-between mb-5"><h2 class="font-display text-lg font-bold">Pending Approvals</h2><span class="badge badge-rose">{{approvals().length}} waiting</span></div>
      <div class="space-y-3">
        @for(a of approvals();track a.id){
          <div class="flex items-center gap-3 p-4 bg-[var(--bg-glass)] border border-[var(--border-subtle)] rounded-xl">
            <div class="avatar avatar-sm text-xs font-bold flex-shrink-0" [style.background]="a.gradient" style="color:#fff">{{a.init}}</div>
            <div class="flex-1 min-w-0"><div class="font-semibold text-sm text-[var(--text-primary)] truncate">{{a.name}}</div><div class="text-xs text-[var(--text-muted)]">{{a.type}} - {{a.sub}}</div></div>
            <div class="flex gap-2 flex-shrink-0"><button (click)="approve(a)" class="btn btn-primary btn-sm">Approve</button><button (click)="reject(a)" class="btn btn-ghost btn-sm">Reject</button></div>
          </div>
        }
        @if(approvals().length===0){<div class="text-center py-8 text-[var(--text-muted)]">All caught up. No pending approvals.</div>}
      </div>
    </div>
    <div class="glass-card-elevated p-6">
      <div class="flex items-center justify-between mb-5"><h2 class="font-display text-lg font-bold">Recent Registrations</h2><a routerLink="/admin/users" class="btn btn-ghost btn-sm">View all</a></div>
      <div class="overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>User</th><th>Role</th><th>Joined</th><th>Status</th><th></th></tr></thead>
          <tbody>@for(u of recentUsers;track u.id){<tr><td>{{u.name}}</td><td><span class="badge text-[0.65rem]" [class]="u.role==='Candidate'?'badge-cyan':'badge-violet'">{{u.role}}</span></td><td class="text-xs text-[var(--text-muted)]">{{u.joined}}</td><td><span class="badge text-[0.65rem]" [class]="u.status==='Active'?'badge-emerald':'badge-amber'">{{u.status}}</span></td><td><button (click)="selectedUser.set(u)" class="btn btn-ghost btn-sm">View</button></td></tr>}</tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="grid lg:grid-cols-3 gap-6">
    <div class="glass-card-elevated p-6"><h2 class="font-display font-bold text-lg mb-5">Platform Health</h2><div class="space-y-4">@for(h of health;track h.label){<div><div class="flex justify-between text-sm mb-1.5"><span class="text-[var(--text-secondary)]">{{h.label}}</span><span class="font-semibold">{{h.value}}</span></div><div class="h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden"><div class="h-full rounded-full" [style.background]="h.pct>80?'var(--accent-emerald)':'#f59e0b'" [style.width]="h.pct+'%'"></div></div></div>}</div></div>
    <div class="glass-card-elevated p-6"><h2 class="font-display font-bold text-lg mb-5">Support Tickets</h2><div class="space-y-3">@for(t of tickets;track t.id){<div class="p-3 rounded-xl border bg-[var(--bg-glass)] border-[var(--border-subtle)]"><div class="font-semibold text-sm text-[var(--text-primary)]">{{t.subject}}</div><div class="text-xs text-[var(--text-muted)] mt-0.5">{{t.user}} - {{t.time}} - {{t.priority}}</div></div>}</div></div>
    <div class="glass-card-elevated p-6"><h2 class="font-display font-bold text-lg mb-5">Categories</h2><div class="space-y-2">@for(c of catBreakdown;track c.name){<div class="flex items-center gap-2 text-sm"><div class="w-3 h-3 rounded-sm flex-shrink-0" [style.background]="c.color"></div><span class="flex-1 text-[var(--text-secondary)] truncate">{{c.name}}</span><span class="font-bold text-[var(--text-primary)]">{{c.count}}</span></div>}</div></div>
  </div>
  @if(showBroadcast()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.72)">
      <div class="glass-card-elevated p-6 w-full max-w-lg"><h2 class="font-display text-xl font-bold mb-4">Broadcast message</h2><select [(ngModel)]="broadcastRole" class="form-input form-select mb-3"><option value="all">All users</option><option value="candidates">Candidates</option><option value="trainers">Trainers</option></select><textarea [(ngModel)]="broadcastMessage" class="form-input w-full mb-4" rows="4" placeholder="Message..."></textarea><div class="flex gap-3"><button (click)="sendBroadcast()" class="btn btn-primary flex-1" [disabled]="!broadcastMessage.trim()">Send</button><button (click)="showBroadcast.set(false)" class="btn btn-ghost flex-1">Cancel</button></div></div>
    </div>
  }
  @if(selectedUser()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.72)">
      <div class="glass-card-elevated p-6 w-full max-w-md"><div class="flex items-center justify-between mb-4"><h2 class="font-display text-xl font-bold">{{selectedUser()!.name}}</h2><button (click)="selectedUser.set(null)" class="btn btn-ghost btn-sm">Close</button></div><div class="space-y-2 text-sm"><div>Role: {{selectedUser()!.role}}</div><div>Joined: {{selectedUser()!.joined}}</div><div>Status: {{selectedUser()!.status}}</div></div></div>
    </div>
  }
</div>`})
export class AdminDashboardComponent implements OnInit {
  private exportService = inject(ExportService);
  private approvalService = inject(ApprovalService);
  private notifications = inject(NotificationService);
  private courseWorkflow = inject(CourseWorkflowService);
  showBroadcast = signal(false);
  selectedUser = signal<any | null>(null);
  broadcastRole = 'all';
  broadcastMessage = '';
  approvals = signal(this.loadApprovals());
  kpis=[
    {v:'24,840',value:24840,l:'Total users',ch:'+842 this week',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},
    {v:'324',value:324,l:'Trainers',ch:'+12 this month',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'},
    {v:'840',value:840,l:'Courses',ch:'+18 this month',g:'linear-gradient(90deg,#10b981,#059669)'},
    {v:'$124K',value:124,prefix:'$',suffix:'K',l:'Revenue',ch:'+$18K',g:'linear-gradient(90deg,#f59e0b,#d97706)'},
    {v:'48,240',value:48240,l:'Certificates',ch:'+1,840',g:'linear-gradient(90deg,#f43f5e,#be123c)'},
    {v:'4.8',value:4.8,decimals:1,l:'Rating',ch:'+0.1 Q',g:'linear-gradient(90deg,#0891b2,#0284c7)'}
  ];
  recentUsers=this.loadRecentUsers();
  health=[{label:'Server uptime',value:'99.98%',pct:100},{label:'API response',value:'142ms avg',pct:90},{label:'Storage used',value:'68%',pct:68},{label:'CDN bandwidth',value:'Normal',pct:42}];
  tickets=[{id:1,subject:'Certificate not generated',user:'Sara A.',time:'1h ago',priority:'High'},{id:2,subject:'Video will not load on mobile',user:'Youssef B.',time:'3h ago',priority:'Medium'},{id:3,subject:'Payment receipt request',user:'Nadia B.',time:'5h ago',priority:'Low'}];
  catBreakdown=[{name:'Development',count:248,color:'#7c3aed'},{name:'AI & ML',count:88,color:'#00e5ff'},{name:'Data Science',count:98,color:'#10b981'},{name:'Design',count:112,color:'#f59e0b'},{name:'Cybersecurity',count:54,color:'#f43f5e'}];
  ngOnInit(){ this.approvalService.fetchBackendApprovals().subscribe(()=>this.refreshApprovals()); }
  approve(a:any){
    if (a.type === 'New course') this.courseWorkflow.approve(a.courseId);
    else this.approvalService.approve(a);
    this.refreshApprovals();
  }
  reject(a:any){
    if (a.type === 'New course') this.courseWorkflow.reject(a.courseId);
    else this.approvalService.reject(a);
    this.refreshApprovals();
  }
  exportReport(){ this.exportService.csv('admin-dashboard-report.csv', this.kpis.map(k=>({metric:k.l,value:k.v,change:k.ch}))); }
  sendBroadcast(){
    this.notifications.createBroadcast(this.broadcastRole, this.broadcastMessage.trim());
    localStorage.setItem('admin_last_broadcast', JSON.stringify({role:this.broadcastRole,message:this.broadcastMessage,createdAt:new Date().toISOString()}));
    this.broadcastMessage='';
    this.showBroadcast.set(false);
  }
  private refreshApprovals(){
    this.approvals.set(this.loadApprovals());
    this.recentUsers = this.loadRecentUsers();
  }
  private loadApprovals(){
    const trainerApprovals = this.approvalService.getApprovals();
    const courseApprovals = this.courseWorkflow.listAll()
      .filter((course) => course.status === 'review')
      .map((course) => ({
        id: `course-${course.id}`,
        courseId: course.id,
        name: course.title,
        init: 'CR',
        gradient: 'linear-gradient(135deg,#0891b2,#00e5ff)',
        type: 'New course',
        sub: `${course.trainerName} - ${course.category}`,
        createdAt: course.updatedAt,
      }));
    return [...courseApprovals, ...trainerApprovals].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  private loadRecentUsers(){
    const seed=[{id:1,name:'Sara Aissaoui',role:'Candidate',joined:'2h ago',status:'Active'},{id:2,name:'Ahmed Hamdi',role:'Trainer',joined:'4h ago',status:'Pending'},{id:3,name:'Nadia Benali',role:'Candidate',joined:'1d ago',status:'Active'},{id:4,name:'Karim Hassan',role:'Trainer',joined:'2d ago',status:'Active'}];
    try {
      const users = JSON.parse(localStorage.getItem('admin_users') || 'null') || seed;
      return users.slice(0, 6).map((u:any)=>({ id:u.id, name:u.name || `${u.prenom || ''} ${u.nom || ''}`.trim(), role:u.role === 'FORMATEUR' ? 'Trainer' : u.role === 'CANDIDAT' ? 'Candidate' : u.role, joined:u.joined || 'Just now', status:u.status || (u.statut === 'EN_ATTENTE' ? 'Pending' : 'Active') }));
    } catch { return seed; }
  }
}
