import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';

@Component({ selector:'app-formateur-dashboard', standalone:true, imports:[RouterLink,CommonModule,FormsModule,CountUpDirective], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-start justify-between flex-wrap gap-4 mb-8">
    <div>
      <h1 class="font-display text-3xl font-bold mb-1">Welcome back, {{trainerName()}} </h1>
      <p style="color:var(--text-secondary)">You have <strong style="color:#fb7185">{{pendingCount}} pending reviews</strong>  -  <strong style="color:#34d399">2,840 active students</strong></p>
    </div>
    <a routerLink="/formateur/creer-cours" class="btn btn-primary">+ Create Course</a>
  </div>

  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    @for(s of stats;track s.l){
      <div class="stat-card" [style]="'--stat-line:'+s.g">
        <div class="flex justify-between mb-2"><div><div class="stat-value" [appCountUp]="s.value" [countPrefix]="s.prefix || ''" [countSuffix]="s.suffix || ''" [countDecimals]="s.decimals || 0">{{s.v}}</div><div class="stat-label">{{s.l}}</div></div><span class="text-2xl">{{s.i}}</span></div>
        <div class="stat-change up text-xs">{{s.ch}}</div>
      </div>
    }
  </div>

  <div class="grid lg:grid-cols-[1fr_320px] gap-6">
    <div class="space-y-6">
      <!-- Revenue chart -->
      <div class="glass-card-elevated p-6">
        <div class="flex items-center justify-between mb-5">
          <h2 class="font-display text-lg font-bold">Revenue Overview</h2>
          <div class="flex gap-1 p-1 rounded-lg" style="background:var(--bg-elevated)">
            @for(t of ['6M','1Y','All'];track t){
              <button (click)="revPeriod.set(t)" class="px-3 py-1.5 rounded-md text-xs font-medium transition-all" [style]="revPeriod()===t?'background:var(--bg-surface);color:var(--text-primary)':'color:var(--text-muted)'">{{t}}</button>
            }
          </div>
        </div>
        <div class="flex items-end gap-2 h-28 mb-3">
          @for(b of bars;track b.m){
            <div class="flex-1 flex flex-col items-center gap-1">
              <div class="flex-1 w-full rounded-t-md cursor-pointer transition-all hover:opacity-80" [style.background]="b.cur?'rgba(0,229,255,0.6)':'rgba(124,58,237,0.4)'" [style.min-height]="b.p+'%'" [title]="b.m+': $'+b.v"></div>
              <span class="text-[0.65rem]" [style.color]="b.cur?'var(--accent-cyan)':'var(--text-muted)'">{{b.m}}</span>
            </div>
          }
        </div>
        <div class="flex justify-between text-xs" style="color:var(--text-muted)"><span>6-month total: <strong style="color:var(--text-primary)">$39,740</strong></span><span>Best: <strong style="color:var(--accent-cyan)">May - $8,240</strong></span></div>
      </div>

      <!-- Courses table -->
      <div class="glass-card-elevated p-6">
        <div class="flex items-center justify-between mb-5">
          <h2 class="font-display text-lg font-bold">My Courses</h2>
          <a routerLink="/formateur/creer-cours" class="btn btn-primary btn-sm">+ New</a>
        </div>
        <div class="space-y-3">
          @for(c of courses;track c.t){
            <div class="flex items-center gap-4 p-4 rounded-xl border transition-colors" style="background:var(--bg-glass);border-color:var(--border-subtle)">
              <img [src]="c.image" [alt]="c.t" class="w-12 h-9 rounded-lg object-cover flex-shrink-0"/>
              <div class="flex-1 min-w-0"><div class="font-semibold text-sm">{{c.t}}</div><div class="text-xs" style="color:var(--text-muted)">{{c.students}} students  -  * {{c.r}}</div></div>
              <div class="text-right flex-shrink-0"><div class="font-bold text-sm" style="color:#34d399">{{c.rev}}</div><div class="text-xs" style="color:var(--text-muted)">this month</div></div>
              <span class="badge flex-shrink-0" [class]="c.live?'badge-emerald':'badge-amber'">{{c.live?'Live':'Review'}}</span>
            </div>
          }
        </div>
      </div>

      <!-- Pending submissions -->
      <div class="glass-card-elevated p-6">
        <div class="flex items-center justify-between mb-5"><h2 class="font-display text-lg font-bold">Pending Reviews</h2><span class="badge badge-rose">{{pendingCount}} pending</span></div>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead><tr><th>Student</th><th>Course</th><th>Assignment</th><th>Submitted</th><th>Action</th></tr></thead>
            <tbody>
              @for(r of pending();track r.s){
                <tr>
                  <td><div class="flex items-center gap-2"><div class="avatar avatar-sm text-xs font-bold" [style.background]="r.g" style="color:#fff">{{r.init}}</div><span>{{r.s}}</span></div></td>
                  <td>{{r.c}}</td><td>{{r.a}}</td><td style="color:var(--text-muted)">{{r.t}}</td>
                  <td><button (click)="reviewSubmission(r)" class="btn btn-primary btn-sm">Review</button></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="space-y-5">
      <!-- Trainer profile card -->
      <div class="glass-card-elevated p-6 text-center">
        <div class="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4" style="background:linear-gradient(135deg,#0891b2,var(--accent-cyan))">{{trainerInitials()}}</div>
        <div class="font-display text-lg font-bold">{{trainerFullName()}}</div>
        <div class="text-sm mb-2" style="color:var(--text-muted)">{{trainerSpecialite()}}</div>
        <span class="badge badge-emerald mb-4">Verified Trainer</span>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div><div class="font-bold">6</div><div class="text-xs" style="color:var(--text-muted)">Courses</div></div>
          <div><div class="font-bold">2.8K</div><div class="text-xs" style="color:var(--text-muted)">Students</div></div>
          <div><div class="font-bold">4.9*</div><div class="text-xs" style="color:var(--text-muted)">Rating</div></div>
        </div>
        <button (click)="editProfile()" class="btn btn-ghost btn-sm btn-block mt-4">Edit Profile</button>
      </div>

      <!-- Quick actions -->
      <div class="glass-card-elevated p-5">
        <div class="font-bold text-sm mb-3">Quick actions</div>
        <div class="space-y-2">
          <a routerLink="/formateur/creer-cours" class="btn btn-primary btn-sm btn-block">+ Create new course</a>
          <a routerLink="/formateur/etudiants" class="btn btn-ghost btn-sm btn-block">View students</a>
          <a routerLink="/formateur/analytics" class="btn btn-ghost btn-sm btn-block">Analytics</a>
          <a routerLink="/formateur/messages" class="btn btn-ghost btn-sm btn-block">Messages</a>
        </div>
      </div>

      <!-- Top students -->
      <div class="glass-card-elevated p-5">
        <div class="font-bold text-sm mb-4">Top students</div>
        <div class="space-y-3">
          @for(s of topStudents;track s.n){
            <div class="flex items-center gap-3">
              <span class="text-sm font-bold w-5" style="color:var(--text-muted)">{{$index+1}}</span>
              <div class="avatar avatar-sm text-xs font-bold" [style.background]="s.g" style="color:#fff">{{s.init}}</div>
              <div class="flex-1 min-w-0"><div class="text-sm font-semibold truncate">{{s.n}}</div><div class="text-xs" style="color:var(--text-muted)">{{s.course}}  -  {{s.p}}%</div></div>
              <div class="w-2 h-2 rounded-full" [style.background]="s.online?'var(--accent-emerald)':'var(--text-muted)'"></div>
            </div>
          }
        </div>
      </div>
    </div>
  </div>

  @if(showReviewModal()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.7)">
      <div class="glass-card-elevated p-6 w-full max-w-lg">
        <h3 class="font-display text-xl font-bold mb-2">Review Submission</h3>
        <p class="text-sm mb-4" style="color:var(--text-secondary)">{{reviewTarget?.s}} - {{reviewTarget?.a}}</p>
        <textarea class="form-input w-full mb-4" rows="4" placeholder="Write your feedback..." [(ngModel)]="reviewFeedback"></textarea>
        <div class="flex items-center gap-3 mb-4">
          <label class="text-sm" style="color:var(--text-secondary)">Score:</label>
          <input type="number" class="form-input w-24" min="0" max="100" [(ngModel)]="reviewScore" placeholder="0-100"/>
          <span class="text-sm" style="color:var(--text-muted)">/100</span>
        </div>
        <div class="flex gap-3">
          <button (click)="submitReview()" class="btn btn-primary flex-1">Submit Review</button>
          <button (click)="showReviewModal.set(false)" class="btn btn-ghost flex-1">Cancel</button>
        </div>
      </div>
    </div>
  }
  @if(showProfileModal()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.7)">
      <div class="glass-card-elevated p-6 w-full max-w-md">
        <h3 class="font-display text-xl font-bold mb-4">Edit Trainer Profile</h3>
        <label class="form-label">Specialty</label>
        <input [(ngModel)]="profileSpecialite" class="form-input mb-4" placeholder="Example: Full Stack Trainer"/>
        <label class="form-label">Bio</label>
        <textarea [(ngModel)]="profileBio" class="form-input w-full mb-4" rows="4" placeholder="Short trainer bio"></textarea>
        <div class="flex gap-3">
          <button (click)="saveProfile()" class="btn btn-primary flex-1" [disabled]="!profileSpecialite.trim()">Save</button>
          <button (click)="showProfileModal.set(false)" class="btn btn-ghost flex-1">Cancel</button>
        </div>
      </div>
    </div>
  }
</div>`
})
export class FormateurDashboardComponent implements OnInit {
  private auth = inject(AuthService);
  revPeriod = signal('6M');
  showReviewModal = signal(false);
  showProfileModal = signal(false);
  reviewTarget: any = null;
  reviewFeedback = '';
  reviewScore = 85;
  pendingCount = 12;
  profileSpecialite = 'Senior Full Stack Trainer';
  profileBio = '';

  trainerName = computed(() => this.auth.currentUser()?.prenom || 'Trainer');
  trainerFullName = computed(() => {
    const u = this.auth.currentUser();
    return u ? `${u.prenom} ${u.nom}` : 'Trainer';
  });
  trainerInitials = computed(() => {
    const u = this.auth.currentUser();
    return u ? `${u.prenom[0]}${u.nom[0]}` : 'T';
  });
  trainerSpecialite = computed(() => (this.auth.currentUser() as any)?.specialite || 'Senior Full Stack Trainer');

  ngOnInit() {}

  stats=[
    {v:'2,840',value:2840,l:'Total students',i:'ST',ch:'+142 this month',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},
    {v:'$8,240',value:8240,prefix:'$',l:'Monthly revenue',i:'$',ch:'+$1,240 vs last',g:'linear-gradient(90deg,#10b981,#059669)'},
    {v:'4.9',value:4.9,decimals:1,l:'Avg rating',i:'*',ch:' +0.1 this month',g:'linear-gradient(90deg,#f59e0b,#d97706)'},
    {v:'6',value:6,l:'Active courses',i:'CR',ch:'1 pending review',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'}
  ];
  bars=[
    {m:'Nov',p:63,v:5200,cur:false},{m:'Dec',p:74,v:6100,cur:false},{m:'Jan',p:70,v:5800,cur:false},
    {m:'Feb',p:82,v:6800,cur:false},{m:'Mar',p:87,v:7200,cur:false},{m:'May',p:100,v:8240,cur:true}
  ];
  courses=[
    {t:'Machine Learning A-Z',students:1240,r:'4.9',rev:'$4,120',image:'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=900&q=80',g:'linear-gradient(135deg,#1e1b4b,#312e81)',live:true},
    {t:'React Developer 2025',students:840,r:'4.8',rev:'$2,680',image:'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80',g:'linear-gradient(135deg,#0891b2,#00e5ff)',live:true},
    {t:'Figma Masterclass',students:480,r:'4.7',rev:'$960',image:'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=900&q=80',g:'linear-gradient(135deg,#14532d,#15803d)',live:true},
    {t:'NestJS Advanced',students:280,r:'4.9',rev:'$480',image:'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',g:'linear-gradient(135deg,#3b0764,#7e22ce)',live:false}
  ];
  private pendingList = [
    {id:1,s:'Amine Ouali',init:'AO',g:'linear-gradient(135deg,#7c3aed,#00e5ff)',c:'ML A-Z',a:'Linear Regression Project',t:'2h ago'},
    {id:2,s:'Youssef Belhaj',init:'YB',g:'linear-gradient(135deg,#0891b2,#00e5ff)',c:'React Dev',a:'Todo App Component',t:'5h ago'},
    {id:3,s:'Nadia Benali',init:'NB',g:'linear-gradient(135deg,#15803d,#4ade80)',c:'Figma',a:'Design System',t:'1d ago'},
  ];
  pending = signal([...this.pendingList]);
  topStudents=[
    {n:'Amine Ouali',init:'AO',g:'linear-gradient(135deg,#7c3aed,#00e5ff)',course:'ML A-Z',p:89,online:true},
    {n:'Youssef Belhaj',init:'YB',g:'linear-gradient(135deg,#0891b2,#00e5ff)',course:'React Dev',p:72,online:true},
    {n:'Nadia Benali',init:'NB',g:'linear-gradient(135deg,#15803d,#4ade80)',course:'Figma',p:95,online:false}
  ];

  reviewSubmission(r: any): void { this.reviewTarget = r; this.reviewFeedback = ''; this.reviewScore = 85; this.showReviewModal.set(true); }
  submitReview(): void {
    this.pending.update(p => p.filter(x => x !== this.reviewTarget));
    this.pendingCount = Math.max(0, this.pendingCount - 1);
    this.showReviewModal.set(false);
  }
  editProfile(): void {
    const user = this.auth.currentUser() as any;
    this.profileSpecialite = user?.specialite || this.trainerSpecialite();
    this.profileBio = user?.bio || '';
    this.showProfileModal.set(true);
  }
  saveProfile(): void {
    this.auth.updateCurrentUser({ specialite: this.profileSpecialite.trim(), bio: this.profileBio.trim() } as any);
    this.showProfileModal.set(false);
  }
}

