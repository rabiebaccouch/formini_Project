import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="inline-block flex-shrink-0">
      <ng-container [ngSwitch]="name">
        <ng-container *ngSwitchCase="'heart'"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/></ng-container>
        <ng-container *ngSwitchCase="'dashboard'"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></ng-container>
        <ng-container *ngSwitchCase="'book'"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H21"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H21v20H6.5A2.5 2.5 0 0 1 4 19.5Z"/></ng-container>
        <ng-container *ngSwitchCase="'search'"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></ng-container>
        <ng-container *ngSwitchCase="'certificate'"><circle cx="12" cy="8" r="5"/><path d="M8.5 12.5 7 22l5-3 5 3-1.5-9.5"/></ng-container>
        <ng-container *ngSwitchCase="'message'"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/></ng-container>
        <ng-container *ngSwitchCase="'user'"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></ng-container>
        <ng-container *ngSwitchCase="'settings'"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1A2 2 0 1 1 4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.3 7A2 2 0 1 1 7.1 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1A2 2 0 1 1 19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1Z"/></ng-container>
        <ng-container *ngSwitchCase="'plus'"><path d="M12 5v14M5 12h14"/></ng-container>
        <ng-container *ngSwitchCase="'users'"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></ng-container>
        <ng-container *ngSwitchCase="'chart'"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></ng-container>
        <ng-container *ngSwitchCase="'tag'"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r=".5"/></ng-container>
        <ng-container *ngSwitchCase="'bell'"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></ng-container>
        <ng-container *ngSwitchCase="'log-out'"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></ng-container>
        <ng-container *ngSwitchCase="'moon'"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></ng-container>
        <ng-container *ngSwitchCase="'sun'"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></ng-container>
        <ng-container *ngSwitchCase="'palette'"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 0 0 0 20h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h3a7 7 0 0 0 0-14Z"/></ng-container>
        <ng-container *ngSwitchCase="'send'"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></ng-container>
        <ng-container *ngSwitchCase="'inbox'"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="m5.5 5 3-3h7l3 3"/><path d="M2 12v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-7L18.5 5h-13Z"/></ng-container>
        <ng-container *ngSwitchCase="'check'"><path d="M20 6 9 17l-5-5"/></ng-container>
        <ng-container *ngSwitchCase="'x'"><path d="M18 6 6 18M6 6l12 12"/></ng-container>
        <ng-container *ngSwitchCase="'eye'"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></ng-container>
        <ng-container *ngSwitchCase="'eye-off'"><path d="M3 3l18 18"/><path d="M10.6 10.6A3 3 0 0 0 12 15a3 3 0 0 0 2.4-1.2"/><path d="M9.9 5.2A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.7 3.5"/><path d="M6.1 6.8C3.5 8.6 2 12 2 12s3.5 7 10 7a10.7 10.7 0 0 0 4.2-.9"/></ng-container>
        <ng-container *ngSwitchCase="'trash'"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></ng-container>
        <ng-container *ngSwitchCase="'alert'"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></ng-container>
        <ng-container *ngSwitchCase="'info'"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></ng-container>
        <ng-container *ngSwitchCase="'code'"><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/></ng-container>
        <ng-container *ngSwitchCase="'brain'"><path d="M9 2a3 3 0 0 0-3 3v1a4 4 0 0 0 0 8v1a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M15 2a3 3 0 0 1 3 3v1a4 4 0 0 1 0 8v1a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z"/></ng-container>
        <ng-container *ngSwitchCase="'shield'"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></ng-container>
        <ng-container *ngSwitchCase="'cloud'"><path d="M17.5 19H7a5 5 0 1 1 1.1-9.9A6 6 0 0 1 19 11.5 3.8 3.8 0 0 1 17.5 19Z"/></ng-container>
        <ng-container *ngSwitchCase="'database'"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></ng-container>
        <ng-container *ngSwitchCase="'phone'"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></ng-container>
        <ng-container *ngSwitchCase="'brush'"><path d="M9.5 19.5c-1.5 1.5-4.5 1-5.5.5 1.5-1 1-4 2.5-5.5a3 3 0 0 1 4.2 4.2Z"/><path d="M12 17 22 7l-5-5L7 12"/></ng-container>
        <ng-container *ngSwitchCase="'briefcase'"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></ng-container>
        <ng-container *ngSwitchCase="'building'"><path d="M4 22V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v18"/><path d="M9 22v-5h3v5M8 6h.01M13 6h.01M8 10h.01M13 10h.01M8 14h.01M13 14h.01M17 9h3v13"/></ng-container>
        <ng-container *ngSwitchCase="'wrench'"><path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.5 2.5-2.1-2.1 2.5-2.5Z"/></ng-container>
        <ng-container *ngSwitchCase="'bolt'"><path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z"/></ng-container>
        <ng-container *ngSwitchCase="'calculator'"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/></ng-container>
        <ng-container *ngSwitchCase="'atom'"><circle cx="12" cy="12" r="1"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)"/><ellipse cx="12" cy="12" rx="4" ry="9"/></ng-container>
        <ng-container *ngSwitchCase="'megaphone'"><path d="m3 11 18-5v12L3 14v-3Z"/><path d="M7 14v5a2 2 0 0 0 2 2h1"/></ng-container>
        <ng-container *ngSwitchCase="'globe'"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></ng-container>
        <ng-container *ngSwitchCase="'star'"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3L5.8 21 7 14.2 2 9.3l6.9-1L12 2Z"/></ng-container>
        <ng-container *ngSwitchCase="'play'"><path d="m8 5 11 7-11 7V5Z"/></ng-container>
        <ng-container *ngSwitchCase="'bookmark'"><path d="M19 21 12 17 5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/></ng-container>
        <ng-container *ngSwitchCase="'folder'"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></ng-container>
        <ng-container *ngSwitchCase="'file'"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/></ng-container>
        <ng-container *ngSwitchCase="'download'"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></ng-container>
        <ng-container *ngSwitchCase="'edit'"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></ng-container>
        <ng-container *ngSwitchCase="'arrow-left'"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></ng-container>
        <ng-container *ngSwitchCase="'arrow-right'"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></ng-container>
        <ng-container *ngSwitchCase="'refresh'"><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 16v5h5"/><path d="M3 12A9 9 0 0 1 18.5 5.7L21 8"/><path d="M21 8V3h-5"/></ng-container>
        <ng-container *ngSwitchCase="'sparkles'"><path d="M12 3 10.5 8.5 5 10l5.5 1.5L12 17l1.5-5.5L19 10l-5.5-1.5L12 3Z"/><path d="M19 15l-.8 2.2L16 18l2.2.8L19 21l.8-2.2L22 18l-2.2-.8L19 15Z"/></ng-container>
        <ng-container *ngSwitchCase="'credit-card'"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/></ng-container>
        <ng-container *ngSwitchDefault><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></ng-container>
      </ng-container>
    </svg>
  `,
})
export class IconComponent {
  @Input() name = 'circle';
  @Input() size = 18;
}
