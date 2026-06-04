import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NotificationToastComponent } from './shared/components/notification-toast/notification-toast.component';
import { LoadingSpinnerComponent } from './shared/components/loading-spinner/loading-spinner.component';
import { NotificationService } from './core/services/notification.service';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, NotificationToastComponent, LoadingSpinnerComponent],
  template: `
    <div class="min-h-screen bg-[var(--bg-void)]">
      <div class="bg-mesh"></div>
      <app-loading-spinner />
      <main class="relative z-10"><router-outlet /></main>
      <app-notification-toast />
    </div>
  `,
})
export class AppComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  ngOnInit(): void { if(this.authService.isAuthenticated) this.notificationService.refreshUnreadCount(); }
}
