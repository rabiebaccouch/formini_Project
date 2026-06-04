import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-help-center',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NavbarComponent, IconComponent],
  template: `
<div class="min-h-screen bg-[var(--bg-void)]">
  <div class="bg-mesh"></div>
  <app-navbar/>
  <main class="max-w-6xl mx-auto px-6 pt-32 pb-20 relative z-10">
    <div class="text-center mb-12">
      <span class="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-cyan)]">Help Center</span>
      <h1 class="font-display text-[clamp(2.2rem,5vw,4rem)] font-black mt-3 mb-4 text-[var(--text-primary)]">How can we help?</h1>
      <p class="text-[var(--text-secondary)] max-w-2xl mx-auto">Find quick answers for learning, trainer workflows, certificates, payments, and account settings.</p>
    </div>
    <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
      @for(item of topics; track item.title){
        <a [routerLink]="item.link" class="home-support-card no-underline hover-lift">
          <span class="w-11 h-11 rounded-2xl flex items-center justify-center" [style.background]="item.bg" [style.color]="item.color"><app-icon [name]="item.icon" [size]="22"></app-icon></span>
          <div><h2 class="font-display font-bold text-[var(--text-primary)] mb-1">{{item.title}}</h2><p class="text-sm text-[var(--text-secondary)] leading-relaxed">{{item.desc}}</p></div>
        </a>
      }
    </div>
    <div class="glass-card-elevated p-7">
      <h2 class="font-display text-xl font-bold mb-5">Frequently asked questions</h2>
      @for(faq of faqs; track faq.q){
        <details class="py-4 border-b last:border-0" style="border-color:var(--border-subtle)">
          <summary class="cursor-pointer font-semibold text-[var(--text-primary)]">{{faq.q}}</summary>
          <p class="text-sm text-[var(--text-secondary)] leading-relaxed mt-3">{{faq.a}}</p>
        </details>
      }
    </div>
    <div class="glass-card-elevated p-7 mt-8">
      <h2 class="font-display text-xl font-bold mb-5">Create a support request</h2>
      <form class="grid md:grid-cols-2 gap-4" (ngSubmit)="submitSupport()">
        <label class="form-group mb-0">
          <span class="form-label">Request type</span>
          <select class="form-input" [(ngModel)]="support.type" name="type">
            <option value="ticket">Ticket</option>
            <option value="contact">Contact form</option>
            <option value="bug">Report a bug</option>
            <option value="course_support">Course support</option>
          </select>
        </label>
        <label class="form-group mb-0">
          <span class="form-label">Email</span>
          <input class="form-input" [(ngModel)]="support.email" name="email" type="email" placeholder="you@example.com"/>
        </label>
        <label class="form-group mb-0 md:col-span-2">
          <span class="form-label">Subject</span>
          <input class="form-input" [(ngModel)]="support.subject" name="subject" required placeholder="What do you need help with?"/>
        </label>
        <label class="form-group mb-0 md:col-span-2">
          <span class="form-label">Message</span>
          <textarea class="form-input min-h-[130px]" [(ngModel)]="support.message" name="message" required placeholder="Describe the issue, question, or course support request."></textarea>
        </label>
        <div class="md:col-span-2 flex items-center justify-between gap-3 flex-wrap">
          <p class="text-sm" [style.color]="supportStatus().startsWith('Ticket') ? 'var(--accent-emerald)' : 'var(--text-muted)'">{{supportStatus() || 'We will route your request to the right team.'}}</p>
          <button class="btn btn-primary" type="submit" [disabled]="submitting() || !support.subject.trim() || !support.message.trim()">
            <app-icon name="send" [size]="16"></app-icon>{{submitting() ? 'Sending' : 'Submit request'}}
          </button>
        </div>
      </form>
    </div>
  </main>
</div>
  `,
})
export class HelpCenterComponent {
  private http = inject(HttpClient);
  submitting = signal(false);
  supportStatus = signal('');
  support = { type: 'ticket', email: '', subject: '', message: '' };
  topics = [
    {icon:'book',title:'Learning',desc:'Enroll in courses, continue lessons, and track progress.',link:'/catalogue',bg:'rgba(0,229,255,0.10)',color:'var(--accent-cyan)'},
    {icon:'certificate',title:'Certificates',desc:'Understand certificate unlocking, verification, and sharing.',link:'/verify-certificate/demo',bg:'rgba(16,185,129,0.10)',color:'var(--accent-emerald)'},
    {icon:'briefcase',title:'Trainers',desc:'Create courses, review students, and manage teaching analytics.',link:'/for-trainers',bg:'rgba(124,58,237,0.10)',color:'var(--accent-violet)'},
    {icon:'message',title:'Messages',desc:'Contact trainers, students, and support from the messaging area.',link:'/auth/login',bg:'rgba(245,158,11,0.10)',color:'var(--accent-amber)'},
    {icon:'credit-card',title:'Payments',desc:'Review payment flow status and course pricing.',link:'/catalogue',bg:'rgba(244,63,94,0.10)',color:'var(--accent-rose)'},
    {icon:'settings',title:'Account',desc:'Update profile, theme, language, and security settings.',link:'/auth/login',bg:'rgba(100,116,139,0.12)',color:'var(--text-secondary)'},
  ];
  faqs = [
    {q:'How do I earn a certificate?', a:'Complete the course requirements and pass the related quiz or final assessment. The certificate page will then show the credential and verification code.'},
    {q:'Why do I see demo data?', a:'Some workflows keep local demo data so you can test the UI without a running production backend. These areas are being replaced by API-backed services step by step.'},
    {q:'Can trainers message students?', a:'Yes. Trainer and candidate messages use shared local threads now, with unread badges in the sidebar.'},
  ];

  submitSupport(): void {
    if (!this.support.subject.trim() || !this.support.message.trim() || this.submitting()) return;
    this.submitting.set(true);
    this.supportStatus.set('');
    this.http.post<any>(`${environment.apiUrl}/support/tickets`, this.support).subscribe({
      next: (response) => {
        this.submitting.set(false);
        this.supportStatus.set(`Ticket ${response?.data?.id ? response.data.id.slice(0, 8) : ''} created.`);
        this.support = { type: 'ticket', email: '', subject: '', message: '' };
      },
      error: () => {
        this.submitting.set(false);
        this.supportStatus.set('Could not submit the request. Please try again.');
      },
    });
  }
}
