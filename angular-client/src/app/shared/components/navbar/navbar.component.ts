import { Component, inject, signal, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ThemeService, Theme } from '../../../core/services/theme.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, IconComponent],
  template: `
    <nav class="navbar" [class.scrolled]="scrolled()">
      <div class="max-w-7xl mx-auto px-6 flex items-center gap-5 w-full h-full">
        <!-- Logo -->
        <a routerLink="/" class="navbar-brand flex items-center gap-2.5 no-underline flex-shrink-0">
          <img src="assets/formini-logo.png" alt="Formini" class="navbar-logo h-11 w-auto" style="filter:drop-shadow(0 0 8px rgba(59,130,246,0.4))"/>
        </a>

        <!-- Nav links -->
        <ul class="hidden md:flex items-center gap-1 list-none flex-1">
          <li><a routerLink="/catalogue" routerLinkActive="!text-[var(--accent-cyan)] !font-semibold" class="px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] rounded-lg transition-all no-underline border border-transparent hover:border-[var(--border-subtle)]">Catalogue</a></li>
          <li><a href="#features" class="px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] rounded-lg transition-all no-underline border border-transparent hover:border-[var(--border-subtle)]">Features</a></li>
          <li><a routerLink="/for-trainers" routerLinkActive="!text-[var(--accent-cyan)] !font-semibold" class="px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] rounded-lg transition-all no-underline border border-transparent hover:border-[var(--border-subtle)]">For Trainers</a></li>
        </ul>

        <div class="flex items-center gap-2.5 ml-auto">
          <!-- Theme switcher -->
          <div class="relative" data-menu-anchor>
            <button (click)="toggleThemeMenu($event)"
              class="w-10 h-10 flex items-center justify-center rounded-xl border-2 transition-all cursor-pointer"
              [class]="getThemeBtnClass()"
              [title]="'Current theme: ' + themeService.theme()">
              <app-icon [name]="getThemeIcon()" [size]="18"></app-icon>
            </button>
            @if(themeMenuOpen()) {
              <div class="absolute right-0 top-full mt-2 w-48 rounded-xl border overflow-hidden z-50 shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
                style="background:var(--bg-elevated);border-color:var(--border-subtle)">
                @for(t of themes; track t.value) {
                  <button (click)="setTheme(t.value)"
                    class="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold transition-all text-left border-b last:border-0"
                    [style.border-bottom-color]="'var(--border-subtle)'"
                    [class]="themeService.theme()===t.value ? 'bg-[var(--accent-violet)] text-white' : 'hover:bg-[var(--bg-glass)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'">
                    <app-icon [name]="t.icon" [size]="18"></app-icon>
                    <span>{{ t.label }}</span>
                    @if(themeService.theme()===t.value){<span class="ml-auto"></span>}
                  </button>
                }
              </div>
            }
          </div>

          @if(authService.isAuthenticated) {
            <div class="relative" data-menu-anchor>
              <button (click)="toggleNotifications($event)" class="relative w-10 h-10 flex items-center justify-center bg-[var(--bg-glass)] border-2 border-[var(--border-subtle)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cyan)] transition-all">
                <app-icon name="bell" [size]="18"></app-icon>
                @if(notifService.unreadCount()>0){<span class="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[var(--accent-rose)] border-2 border-[var(--bg-void)]"></span>}
              </button>
              @if(notificationsOpen()) {
                <div class="absolute right-0 top-full mt-2 w-80 rounded-xl border overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)] z-50"
                  style="background:var(--bg-elevated);border-color:var(--border-subtle)">
                  <div class="flex items-center justify-between px-4 py-3 border-b" style="border-color:var(--border-subtle)">
                    <span class="font-bold text-sm text-[var(--text-primary)]">Notifications</span>
                    <button (click)="markAllNotificationsRead()" class="text-xs font-semibold" style="color:var(--accent-cyan);background:none;border:none;cursor:pointer">Mark all read</button>
                  </div>
                  @for(n of notifications(); track n.id) {
                    <a [routerLink]="notificationLink(n)" (click)="markNotificationRead(n.id)"
                      class="flex gap-3 px-4 py-3 no-underline border-b last:border-b-0 hover:bg-[var(--bg-glass)] transition-colors"
                      [style.border-color]="'var(--border-subtle)'">
                      <span class="w-8 h-8 rounded-xl flex items-center justify-center text-[var(--accent-cyan)] flex-shrink-0" style="background:rgba(0,229,255,0.1)"><app-icon name="bell" [size]="15"></app-icon></span>
                      <span class="min-w-0"><span class="block text-sm font-semibold text-[var(--text-primary)] truncate">{{n.titre}}</span><span class="block text-xs text-[var(--text-muted)] truncate">{{n.message}}</span></span>
                    </a>
                  }
                </div>
              }
            </div>
            <div class="relative" data-menu-anchor>
              <button (click)="goToProfile($event)"
                class="avatar avatar-sm avatar-gradient text-xs cursor-pointer border-2 border-[var(--accent-violet)] hover:border-[var(--accent-cyan)] transition-colors overflow-hidden">
                @if(avatarUrl()){<img [src]="avatarUrl()" alt="Profile" class="w-full h-full object-cover"/>}@else{ {{ getInitials() }} }
              </button>
              @if(menuOpen()) {
                <div class="absolute right-0 top-full mt-2 w-56 rounded-xl border overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)] z-50"
                  style="background:var(--bg-elevated);border-color:var(--border-subtle)">
                  <div class="px-4 py-3 border-b" style="border-color:var(--border-subtle)">
                    <div class="text-sm font-bold text-[var(--text-primary)]">{{ authService.currentUser()?.prenom }} {{ authService.currentUser()?.nom }}</div>
                    <div class="text-xs text-[var(--text-muted)]">{{ authService.currentUser()?.email }}</div>
                  </div>
                  <a [routerLink]="getDashboardLink()" (click)="closeMenu()"
                    class="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-glass)] hover:text-[var(--text-primary)] no-underline transition-colors border-b" [style.border-color]="'var(--border-subtle)'">
                    <app-icon name="dashboard" [size]="17"></app-icon> Dashboard
                  </a>
                  <button (click)="logout()" class="flex items-center gap-3 px-4 py-3 w-full text-sm font-semibold text-[var(--accent-rose)] hover:bg-[rgba(244,63,94,0.1)] transition-colors text-left">
                    <app-icon name="log-out" [size]="17"></app-icon> Sign out
                  </button>
                </div>
              }
            </div>
          } @else {
            <a routerLink="/auth/login" class="btn btn-ghost btn-sm hidden md:inline-flex border-2 font-semibold">Sign in</a>
            <a routerLink="/auth/register" class="btn btn-primary btn-sm font-bold border-2 border-[rgba(124,58,237,0.5)]">Get started</a>
          }

          <button (click)="toggleMobileMenu()" class="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 bg-[var(--bg-glass)] border-2 border-[var(--border-subtle)] rounded-xl">
            <span class="w-5 h-0.5 bg-[var(--text-secondary)] rounded"></span>
            <span class="w-5 h-0.5 bg-[var(--text-secondary)] rounded"></span>
            <span class="w-5 h-0.5 bg-[var(--text-secondary)] rounded"></span>
          </button>
        </div>
      </div>
    </nav>

    @if(mobileOpen()) {
      <div class="fixed top-[70px] left-0 right-0 z-50 md:hidden border-b shadow-lg p-4" style="background:var(--bg-deep);border-color:var(--border-subtle)">
        <ul class="list-none flex flex-col gap-2">
          <li><a routerLink="/catalogue" (click)="closeMobileMenu()" class="block px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] rounded-xl no-underline border border-[var(--border-subtle)]"> Catalogue</a></li>
          <li><a routerLink="/for-trainers" (click)="closeMobileMenu()" class="block px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] rounded-xl no-underline border border-[var(--border-subtle)]"> For Trainers</a></li>
          @if(!authService.isAuthenticated) {
            <li class="flex gap-2 pt-2">
              <a routerLink="/auth/login" (click)="closeMobileMenu()" class="btn btn-ghost btn-sm flex-1 border-2 font-bold">Sign in</a>
              <a routerLink="/auth/register" (click)="closeMobileMenu()" class="btn btn-primary btn-sm flex-1 font-bold">Register</a>
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class NavbarComponent {
  readonly authService = inject(AuthService);
  readonly notifService = inject(NotificationService);
  readonly themeService = inject(ThemeService);
  private readonly router = inject(Router);

  scrolled = signal(false);
  menuOpen = signal(false);
  mobileOpen = signal(false);
  themeMenuOpen = signal(false);
  notificationsOpen = signal(false);

  themes: {value: Theme; label: string; icon: string}[] = [
    { value: 'dark',  label: 'Dark Mode',        icon: 'moon' },
    { value: 'light', label: 'Light Mode',       icon: 'sun' },
    { value: 'blue',  label: 'Blue & Navy',      icon: 'cloud' },
    { value: 'midnight', label: 'Midnight',      icon: 'sparkles' },
    { value: 'aurora', label: 'Aurora',          icon: 'atom' },
  ];

  @HostListener('window:scroll') onScroll() { this.scrolled.set(window.scrollY > 20); }
  @HostListener('document:click', ['$event']) onDocClick(e: MouseEvent) {
    if(!(e.target as HTMLElement).closest('[data-menu-anchor]')) {
      this.menuOpen.set(false); 
      this.themeMenuOpen.set(false);
      this.notificationsOpen.set(false);
    }
  }

  // Methods to handle toggles (no imports in templates!)
  toggleThemeMenu(event?: MouseEvent) { event?.stopPropagation(); this.notificationsOpen.set(false); this.menuOpen.set(false); this.themeMenuOpen.update(v => !v); }
  toggleNotifications(event?: MouseEvent) { event?.stopPropagation(); this.themeMenuOpen.set(false); this.menuOpen.set(false); this.notificationsOpen.update(v => !v); }
  toggleMenu(event?: MouseEvent) { event?.stopPropagation(); this.themeMenuOpen.set(false); this.notificationsOpen.set(false); this.menuOpen.update(v => !v); }
  toggleMobileMenu() { this.mobileOpen.update(v => !v); }
  closeMenu() { this.menuOpen.set(false); }
  closeMobileMenu() { this.mobileOpen.set(false); }
  logout() { this.authService.logout(); this.menuOpen.set(false); }

  getThemeIcon(): string { return ({dark:'moon', midnight:'sparkles', aurora:'atom', light:'sun', blue:'cloud'} as any)[this.themeService.theme()] ?? 'moon'; }
  getThemeBtnClass(): string {
    const t = this.themeService.theme();
    if(t==='light')    return 'bg-[#fef3c7] border-[#d97706] text-[#92400e]';
    if(t==='blue')     return 'bg-[rgba(59,130,246,0.15)] border-[#3b82f6] text-[#93c5fd]';
    if(t==='aurora')   return 'bg-[rgba(168,85,247,0.15)] border-[#a855f7] text-[#c084fc]';
    if(t==='midnight') return 'bg-[rgba(0,229,255,0.08)] border-[#0891b2] text-[#00e5ff]';
    return 'bg-[var(--bg-glass)] border-[var(--border-subtle)] text-[var(--text-secondary)]';
  }
  setTheme(t: Theme) { this.themeService.setTheme(t); this.themeMenuOpen.set(false); }
  getInitials(): string { const u = this.authService.currentUser(); return u ? (u.prenom[0]+u.nom[0]).toUpperCase() : '?'; }
  avatarUrl(): string { return (this.authService.currentUser() as any)?.avatarUrl || ''; }
  getDashboardLink(): string { return ({CANDIDAT:'/candidat/dashboard',FORMATEUR:'/formateur/dashboard',ADMIN:'/admin/dashboard'})[this.authService.userRole] ?? '/'; }
  getProfileLink(): string { return ({CANDIDAT:'/candidat/profil',FORMATEUR:'/formateur/profil',ADMIN:'/admin/users'})[this.authService.userRole] ?? '/'; }
  goToProfile(event?: MouseEvent): void { event?.stopPropagation(); this.menuOpen.set(false); this.router.navigate([this.getProfileLink()]); }
  notifications(): any[] { return this.notifService.localNotifications(this.authService.userRole); }
  notificationLink(n: any): string {
    const role = this.authService.userRole;
    if (role === 'FORMATEUR') return `/formateur/${n.lien === 'certificats' ? 'dashboard' : n.lien}`;
    if (role === 'ADMIN') return '/admin/dashboard';
    return `/candidat/${n.lien || 'dashboard'}`;
  }
  markNotificationRead(id: string): void { this.notifService.markLocalRead(id); this.notifService.refreshUnreadCount(this.authService.userRole); this.notificationsOpen.set(false); }
  markAllNotificationsRead(): void { this.notifService.markAllLocalRead(); this.notifService.refreshUnreadCount(this.authService.userRole); }
}

