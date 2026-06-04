import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ThemeService, Theme } from '../../../core/services/theme.service';
import { IconComponent } from '../icon/icon.component';
import { MessageService } from '../../../core/services/message.service';

@Component({ selector:'app-trainer-layout', standalone:true, imports:[RouterOutlet,RouterLink,RouterLinkActive,CommonModule,IconComponent],
template:`
<div class="flex min-h-screen" style="background:var(--bg-void)">
  @if(sidebarOpen()){<div class="fixed inset-0 z-40 lg:hidden bg-black/60 backdrop-blur-sm" (click)="sidebarOpen.set(false)"></div>}
  <aside class="sidebar z-50" [class.open]="sidebarOpen()">
    <div class="flex items-center gap-2.5 px-5 pb-5 mb-2 border-b" style="border-color:var(--border-subtle)">
      <img src="assets/formini-logo.png" alt="Formini" class="h-10 w-auto"/>
    </div>
    <!-- Trainer badge -->
    <div class="mx-3 mb-3 px-3 py-2.5 rounded-xl border" style="background:rgba(0,229,255,0.06);border-color:rgba(0,229,255,0.2)">
      <div class="text-xs font-bold" style="color:var(--accent-cyan)">Trainer / Verified</div>
      <div class="text-xs mt-0.5 truncate" style="color:var(--text-muted)">{{trainerName()}}</div>
    </div>
    <p class="px-5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]" style="color:var(--text-muted)">Teaching</p>
    <ul class="list-none mb-2">
      <li class="sidebar-nav-item"><a routerLink="/formateur/dashboard" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="dashboard" class="w-5"></app-icon>Dashboard</a></li>
      <li class="sidebar-nav-item"><a routerLink="/formateur/mes-cours" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="book" class="w-5"></app-icon>My Courses</a></li>
      <li class="sidebar-nav-item"><a routerLink="/formateur/creer-cours" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="plus" class="w-5"></app-icon>Create Course</a></li>
      <li class="sidebar-nav-item"><a routerLink="/formateur/etudiants" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="users" class="w-5"></app-icon>Students</a></li>
    </ul>
    <p class="px-5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]" style="color:var(--text-muted)">Analytics</p>
    <ul class="list-none mb-2">
      <li class="sidebar-nav-item"><a routerLink="/formateur/analytics" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="chart" class="w-5"></app-icon>Analytics</a></li>
      <li class="sidebar-nav-item"><a routerLink="/formateur/messages" routerLinkActive="active" (click)="sidebarOpen.set(false)" class="relative"><app-icon name="message" class="w-5"></app-icon>Messages@if(messageUnread()>0){<span class="ml-auto min-w-5 h-5 px-1 rounded-full text-[0.65rem] flex items-center justify-center font-bold text-white" style="background:var(--accent-rose)">{{messageUnread()}}</span>}</a></li>
    </ul>
    <p class="px-5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]" style="color:var(--text-muted)">Account</p>
    <ul class="list-none mb-2">
      <li class="sidebar-nav-item"><a routerLink="/formateur/profil" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="user" class="w-5"></app-icon>Profile</a></li>
      <li class="sidebar-nav-item"><a routerLink="/formateur/settings" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="settings" class="w-5"></app-icon>Settings</a></li>
    </ul>
    <!-- Theme switcher -->
    <div class="mx-3 mt-2 mb-3 p-3 rounded-xl border" style="background:var(--bg-glass);border-color:var(--border-subtle)">
      <div class="text-[0.65rem] font-bold uppercase tracking-wider mb-2" style="color:var(--text-muted)">Theme</div>
      <div class="grid grid-cols-3 gap-1.5">
        @for(t of themes;track t.value){
          <button (click)="themeService.setTheme(t.value)" class="py-2 rounded-lg border-2 transition-all cursor-pointer flex items-center justify-center" [style]="themeService.theme()===t.value?'background:var(--accent-violet);border-color:var(--accent-violet);color:#fff':'background:var(--bg-elevated);border-color:var(--border-subtle);color:var(--text-secondary)'" [title]="t.label"><app-icon [name]="t.icon" [size]="17"></app-icon></button>
        }
      </div>
    </div>
    <div class="flex-1"></div>
    <div class="border-t pt-3 pb-2" style="border-color:var(--border-subtle)">
      <button (click)="auth.logout()" class="flex items-center gap-3 px-5 py-2.5 w-full text-sm font-semibold" style="color:var(--text-secondary);background:none;border:none;cursor:pointer"><app-icon name="log-out" [size]="18"></app-icon>Sign out</button>
    </div>
  </aside>
  <div class="lg:ml-[260px] flex-1 flex flex-col min-w-0">
    <header class="fixed top-0 left-0 lg:left-[260px] right-0 z-30 h-[70px] flex items-center gap-4 px-6 border-b backdrop-blur-xl" style="background:rgba(8,12,20,0.9);border-color:var(--border-subtle)">
      <button class="lg:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 cursor-pointer" style="background:var(--bg-glass);border-color:var(--border-subtle)" (click)="sidebarOpen.set(!sidebarOpen())">
        <span class="w-5 h-0.5 rounded" style="background:var(--text-secondary)"></span>
        <span class="w-5 h-0.5 rounded" style="background:var(--text-secondary)"></span>
        <span class="w-5 h-0.5 rounded" style="background:var(--text-secondary)"></span>
      </button>
      <div class="flex items-center gap-2 lg:hidden">
        <img src="assets/formini-logo.png" alt="Formini" class="h-8 w-auto"/>
      </div>
      <div class="flex-1"></div>
      <a routerLink="/formateur/creer-cours" class="btn btn-primary btn-sm font-bold"><app-icon name="plus" [size]="16"></app-icon>New Course</a>
      <!-- Notification bell -->
      <div class="relative">
      <button (click)="toggleNotifications()" class="relative w-10 h-10 flex items-center justify-center rounded-xl border" style="background:var(--bg-glass);border-color:var(--border-subtle)">
        <app-icon name="bell" [size]="18"></app-icon>
        @if(unreadCount()>0){<span class="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white text-[0.55rem] flex items-center justify-center font-bold" style="background:var(--accent-rose)">{{unreadCount()}}</span>}
      </button>
      @if(notificationsOpen()){
        <div class="absolute right-0 top-12 w-80 rounded-xl border shadow-xl overflow-hidden" style="background:var(--bg-surface);border-color:var(--border-subtle)">
          <div class="flex items-center justify-between p-3 border-b" style="border-color:var(--border-subtle)">
            <span class="font-bold text-sm">Notifications</span>
            <button (click)="markAllNotificationsRead()" class="text-xs" style="color:var(--accent-cyan);background:none;border:none;cursor:pointer">Mark all read</button>
          </div>
          @for(n of notifications();track n.id){
            <a [routerLink]="['/formateur', n.lien === 'certificats' ? 'dashboard' : n.lien]" (click)="markNotificationRead(n.id)" class="block p-3 no-underline border-b" style="border-color:var(--border-subtle)" [style.background]="notif.isLocalRead(n.id)?'transparent':'rgba(0,229,255,0.08)'">
              <div class="text-sm font-semibold" style="color:var(--text-primary)">{{n.titre}}</div>
              <div class="text-xs mt-1" style="color:var(--text-muted)">{{n.message}}</div>
            </a>
          }
        </div>
      }
      </div>
      <a routerLink="/formateur/profil" class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white no-underline overflow-hidden" style="background:linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))">
        @if(avatarUrl()){<img [src]="avatarUrl()" alt="Profile" class="w-full h-full object-cover"/>}@else{ {{trainerInitials()}} }
      </a>
    </header>
    <main class="flex-1 pt-[70px]"><router-outlet/></main>
  </div>
</div>`
})
export class TrainerLayoutComponent {
  auth = inject(AuthService);
  notif = inject(NotificationService);
  themeService = inject(ThemeService);
  messageService = inject(MessageService);
  sidebarOpen = signal(false);

  trainerName = computed(()=>{ const u=this.auth.currentUser(); return u?`${u.prenom} ${u.nom}`:'Trainer'; });
  trainerInitials = computed(()=>{ const u=this.auth.currentUser(); return u?`${u.prenom[0]}${u.nom[0]}`:'T'; });
  unreadCount = this.notif.unreadCount;
  messageUnread = computed(()=>this.messageService.getUnreadTotal(this.currentUserId()));
  notificationsOpen = signal(false);

  themes = [
    {value:'dark'     as Theme, icon:'moon', label:'Dark'},
    {value:'midnight' as Theme, icon:'sparkles', label:'Midnight'},
    {value:'aurora'   as Theme, icon:'atom', label:'Aurora'},
    {value:'light'    as Theme, icon:'sun', label:'Light'},
    {value:'blue'     as Theme, icon:'cloud', label:'Blue'},
  ];

  constructor() { this.notif.refreshUnreadCount(this.auth.userRole); }
  currentUserId(): string { return this.auth.currentUser()?.id || this.auth.userRole.toLowerCase() || 'guest'; }
  notifications(): any[] { return this.notif.localNotifications(this.auth.userRole); }
  avatarUrl(): string { return (this.auth.currentUser() as any)?.avatarUrl || ''; }
  toggleNotifications(): void { this.notificationsOpen.set(!this.notificationsOpen()); }
  markNotificationRead(id: string): void { this.notif.markLocalRead(id); this.notif.refreshUnreadCount(this.auth.userRole); this.notificationsOpen.set(false); }
  markAllNotificationsRead(): void { this.notif.markAllLocalRead(); this.notif.refreshUnreadCount(this.auth.userRole); }
}

