import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { LocalContact, MessageService } from '../../../core/services/message.service';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

type Audience = 'CANDIDAT' | 'FORMATEUR';

@Component({
  selector: 'app-admin-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-6">
    <div>
      <h1 class="font-display text-3xl font-bold mb-1">Admin Messaging</h1>
      <p class="text-[var(--text-secondary)]">Contact registered candidates or trainers, or broadcast to a whole group.</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm" (click)="refreshContacts()"><app-icon name="refresh" [size]="15"></app-icon>Refresh users</button>
  </div>

  <div class="grid lg:grid-cols-[330px_1fr] gap-5">
    <aside class="glass-card-elevated overflow-hidden">
      <div class="p-4 border-b" style="border-color:var(--border-subtle)">
        <label class="form-label">User type</label>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" class="btn btn-sm" [class.btn-primary]="audience()==='CANDIDAT'" [class.btn-ghost]="audience()!=='CANDIDAT'" (click)="setAudience('CANDIDAT')">Candidats</button>
          <button type="button" class="btn btn-sm" [class.btn-primary]="audience()==='FORMATEUR'" [class.btn-ghost]="audience()!=='FORMATEUR'" (click)="setAudience('FORMATEUR')">Formateurs</button>
        </div>
        <input [(ngModel)]="search" class="form-input py-2 text-sm mt-3" placeholder="Search registered names"/>
      </div>

      <div class="max-h-[560px] overflow-y-auto">
        @for(user of filteredContacts(); track user.id) {
          <button type="button" class="admin-message-contact" [class.active]="selected()?.id===user.id" (click)="select(user)">
            <span class="avatar avatar-sm text-xs font-bold" [style.background]="user.gradient" style="color:#fff">{{user.initials}}</span>
            <span class="min-w-0">
              <strong>{{user.name}}</strong>
              <small>{{user.email || user.role}}</small>
            </span>
          </button>
        } @empty {
          <div class="p-5 text-sm text-[var(--text-muted)]">No registered {{audience()==='CANDIDAT' ? 'candidates' : 'trainers'}} found.</div>
        }
      </div>
    </aside>

    <section class="glass-card-elevated p-5">
      <div class="flex items-center justify-between gap-3 flex-wrap mb-5">
        <div>
          <div class="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">Selected recipient</div>
          <h2 class="font-display text-xl font-bold mt-1">{{selected()?.name || 'Choose a user'}}</h2>
        </div>
        <span class="badge" [class]="audience()==='CANDIDAT' ? 'badge-cyan' : 'badge-violet'">{{filteredContacts().length}} {{audience()==='CANDIDAT' ? 'candidats' : 'formateurs'}}</span>
      </div>

      <div class="grid lg:grid-cols-2 gap-5">
        <div class="rounded-xl border p-4" style="border-color:var(--border-subtle);background:var(--bg-glass)">
          <h3 class="font-display font-bold mb-3">Send to selected user</h3>
          <textarea [(ngModel)]="directMessage" class="form-input min-h-[150px]" placeholder="Write a message for the selected user..."></textarea>
          <button type="button" class="btn btn-primary mt-3" [disabled]="!selected() || !directMessage.trim() || sending()" (click)="sendSelected()">
            <app-icon name="send" [size]="16"></app-icon>{{sending() ? 'Sending' : 'Send message'}}
          </button>
        </div>

        <div class="rounded-xl border p-4" style="border-color:var(--border-subtle);background:var(--bg-glass)">
          <h3 class="font-display font-bold mb-3">Broadcast to all {{audience()==='CANDIDAT' ? 'candidats' : 'formateurs'}}</h3>
          <textarea [(ngModel)]="broadcastMessage" class="form-input min-h-[150px]" placeholder="Write a broadcast message..."></textarea>
          <button type="button" class="btn btn-cyan mt-3" [disabled]="!broadcastMessage.trim() || !filteredContacts().length || sending()" (click)="sendBroadcast()">
            <app-icon name="message" [size]="16"></app-icon>{{sending() ? 'Broadcasting' : 'Broadcast'}}
          </button>
        </div>
      </div>

      @if(status()){
        <div class="mt-5 p-3 rounded-xl border text-sm" style="border-color:var(--border-subtle);background:var(--bg-glass);color:var(--text-secondary)">{{status()}}</div>
      }
    </section>
  </div>
</div>
  `,
})
export class AdminMessagesComponent implements OnInit {
  private auth = inject(AuthService);
  private messages = inject(MessageService);
  private toast = inject(ToastService);

  audience = signal<Audience>('CANDIDAT');
  selected = signal<LocalContact | null>(null);
  contacts = signal<LocalContact[]>([]);
  sending = signal(false);
  status = signal('');
  search = '';
  directMessage = '';
  broadcastMessage = '';

  filteredContacts = computed(() => {
    this.messages.version();
    const q = this.search.trim().toLowerCase();
    return this.contacts()
      .filter((contact) => this.matchesAudience(contact))
      .filter((contact) => !q || contact.name.toLowerCase().includes(q) || contact.email?.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  ngOnInit(): void {
    this.refreshContacts();
  }

  setAudience(value: Audience): void {
    this.audience.set(value);
    this.selected.set(null);
    this.status.set('');
  }

  refreshContacts(): void {
    this.messages.syncBackendContacts().subscribe(() => {
      this.contacts.set(this.messages.getContacts(this.currentUserId(), 'ADMIN').filter((contact) => !contact.group && contact.id !== 'support'));
    });
  }

  select(user: LocalContact): void {
    this.selected.set(user);
  }

  sendSelected(): void {
    const target = this.selected();
    if (!target || !this.directMessage.trim()) return;
    this.sending.set(true);
    this.messages.sendMessage(this.currentUserId(), target.id, this.directMessage.trim(), undefined, undefined, this.adminContact(), target)
      .subscribe({
        next: () => {
          this.sending.set(false);
          this.status.set(`Message sent to ${target.name}.`);
          this.toast.success('Message sent', `Admin message delivered to ${target.name}.`);
          this.directMessage = '';
        },
        error: () => {
          this.sending.set(false);
          this.status.set('Message failed. Check the backend session and try again.');
        },
      });
  }

  sendBroadcast(): void {
    const recipients = this.filteredContacts();
    const text = this.broadcastMessage.trim();
    if (!recipients.length || !text) return;
    this.sending.set(true);
    forkJoin(recipients.map((recipient) => this.messages
      .sendMessage(this.currentUserId(), recipient.id, text, undefined, undefined, this.adminContact(), recipient)
      .pipe(map(() => true), catchError(() => of(false)))))
      .subscribe((results) => {
        const sent = results.filter(Boolean).length;
        this.sending.set(false);
        this.status.set(`Broadcast sent to ${sent} of ${recipients.length} ${this.audience() === 'CANDIDAT' ? 'candidats' : 'formateurs'}.`);
        if (sent) this.toast.success('Broadcast sent', `${sent} message(s) delivered.`);
        this.broadcastMessage = '';
      });
  }

  private currentUserId(): string {
    return this.auth.currentUser()?.id || 'admin';
  }

  private adminContact(): LocalContact {
    const user = this.auth.currentUser();
    return {
      id: this.currentUserId(),
      name: user ? `${user.prenom} ${user.nom}`.trim() || 'Admin' : 'Admin',
      email: user?.email || 'admin@formini.com',
      initials: 'AD',
      gradient: 'linear-gradient(135deg,#be123c,#f43f5e)',
      online: true,
      role: 'Admin',
    };
  }

  private matchesAudience(contact: LocalContact): boolean {
    const role = `${contact.role} ${contact.email || ''}`.toLowerCase();
    return this.audience() === 'FORMATEUR'
      ? role.includes('trainer') || role.includes('formateur')
      : role.includes('student') || role.includes('candidate') || role.includes('candidat');
  }
}
