import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/index';
import { trigger, transition, style, animate } from '@angular/animations';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-notification-toast',
  standalone: true,
  imports: [CommonModule, IconComponent],
  animations: [
    trigger('toast', [
      transition(':enter', [style({opacity:0,transform:'translateX(40px) scale(0.95)'}), animate('300ms cubic-bezier(0.34,1.56,0.64,1)', style({opacity:1,transform:'translateX(0) scale(1)'}))]),
      transition(':leave', [animate('200ms ease', style({opacity:0,transform:'translateX(40px)'}))]),
    ]),
  ],
  template: `
    <div class="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      @for (t of toastService.toasts(); track t.id) {
        <div @toast class="pointer-events-auto flex items-start gap-3 p-4 max-w-[360px] w-full rounded-xl border backdrop-blur-sm shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          [class]="getBorderClass(t.type)"
          style="background:var(--bg-elevated)">
          <span class="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" [class]="getIconClass(t.type)">
            <app-icon [name]="getIcon(t.type)" [size]="15"></app-icon>
          </span>
          <div class="flex-1 min-w-0">
            <div class="font-semibold text-sm text-[var(--text-primary)]">{{ t.title }}</div>
            @if (t.message) { <div class="text-xs text-[var(--text-secondary)] mt-0.5">{{ t.message }}</div> }
          </div>
          <button (click)="toastService.dismiss(t.id)" class="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0" title="Close"><app-icon name="x" [size]="16"></app-icon></button>
        </div>
      }
    </div>
  `,
})
export class NotificationToastComponent {
  readonly toastService = inject(ToastService);
  getIcon(type: string): string { return ({success:'check',error:'x',warning:'alert',info:'info'})[type] ?? 'info'; }
  getIconClass(type: string): string {
    return ({success:'bg-[rgba(16,185,129,0.12)] text-[var(--accent-emerald)]',
             error:'bg-[rgba(244,63,94,0.12)] text-[var(--accent-rose)]',
             warning:'bg-[rgba(245,158,11,0.12)] text-[var(--accent-amber)]',
             info:'bg-[rgba(0,229,255,0.12)] text-[var(--accent-cyan)]'})[type] ?? 'text-[var(--accent-cyan)]';
  }
  getBorderClass(type: string): string {
    return ({success:'border-l-4 border-[var(--accent-emerald)] border-r border-t border-b border-[var(--border-subtle)]',
             error:'border-l-4 border-[var(--accent-rose)] border-r border-t border-b border-[var(--border-subtle)]',
             warning:'border-l-4 border-[var(--accent-amber)] border-r border-t border-b border-[var(--border-subtle)]',
             info:'border-l-4 border-[var(--accent-cyan)] border-r border-t border-b border-[var(--border-subtle)]'})[type] ?? 'border border-[var(--border-subtle)]';
  }
}

