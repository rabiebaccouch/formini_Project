import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { IconComponent } from '../icon/icon.component';

@Component({ selector:'app-admin-layout', standalone:true, imports:[RouterOutlet,RouterLink,RouterLinkActive,CommonModule,IconComponent],
template:`
<div class="flex min-h-screen" style="background:var(--bg-void)">
  @if(sidebarOpen()){<div class="fixed inset-0 z-40 lg:hidden bg-black/60 backdrop-blur-sm" (click)="sidebarOpen.set(false)"></div>}
  <aside class="sidebar z-50" [class.open]="sidebarOpen()">
    <div class="flex items-center gap-2.5 px-5 pb-5 mb-2 border-b" style="border-color:var(--border-subtle)">
      <img src="assets/formini-logo.png" alt="Formini" class="h-10 w-auto"/>
    </div>
    <div class="mx-3 mb-3 px-3 py-2.5 rounded-xl border" style="background:rgba(244,63,94,0.06);border-color:rgba(244,63,94,0.2)">
      <div class="text-xs font-bold" style="color:var(--accent-rose)">Administrator</div>
      <div class="text-xs mt-0.5 truncate" style="color:var(--text-muted)">admin&#64;formini.com</div>
    </div>
    <p class="px-5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]" style="color:var(--text-muted)">Management</p>
    <ul class="list-none mb-2">
      <li class="sidebar-nav-item"><a routerLink="/admin/dashboard" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="dashboard" class="w-5"></app-icon>Overview</a></li>
      <li class="sidebar-nav-item"><a routerLink="/admin/users" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="users" class="w-5"></app-icon>Users</a></li>
      <li class="sidebar-nav-item"><a routerLink="/admin/courses" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="book" class="w-5"></app-icon>Courses</a></li>
      <li class="sidebar-nav-item"><a routerLink="/admin/categories" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="tag" class="w-5"></app-icon>Categories</a></li>
      <li class="sidebar-nav-item"><a routerLink="/admin/messages" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="message" class="w-5"></app-icon>Messages</a></li>
      <li class="sidebar-nav-item"><a routerLink="/admin/reports" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="chart" class="w-5"></app-icon>Reports</a></li>
      <li class="sidebar-nav-item"><a routerLink="/admin/activity-logs" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="file" class="w-5"></app-icon>Activity Logs</a></li>
      <li class="sidebar-nav-item"><a routerLink="/admin/project-tests" routerLinkActive="active" (click)="sidebarOpen.set(false)"><app-icon name="check" class="w-5"></app-icon>Formini Project Tests</a></li>
    </ul>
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
      <span class="badge badge-rose text-xs">Admin</span>
    </header>
    <main class="flex-1 pt-[70px]"><router-outlet/></main>
  </div>
</div>`
})
export class AdminLayoutComponent {
  auth = inject(AuthService);
  sidebarOpen = signal(false);
}

