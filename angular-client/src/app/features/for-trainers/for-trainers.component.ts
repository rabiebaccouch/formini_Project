import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-for-trainers',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent, IconComponent],
  template: `
<div class="min-h-screen bg-[var(--bg-void)] overflow-x-hidden">
  <div class="bg-mesh"></div>
  <app-navbar/>

  <section class="relative pt-32 pb-20">
    <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-[1fr_420px] gap-12 items-center">
      <div>
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#a78bfa] bg-[rgba(124,58,237,0.1)] border border-[rgba(124,58,237,0.2)] mb-7"> Trainer program</div>
        <h1 class="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-black leading-tight text-[var(--text-primary)] mb-6">Teach on Formini. Grow with serious learners.</h1>
        <p class="text-lg leading-relaxed text-[var(--text-secondary)] max-w-2xl mb-9">Create structured courses, manage students, review assignments, message learners, and track revenue from one focused trainer workspace.</p>
        <div class="flex flex-wrap gap-4">
          <a routerLink="/auth/register" class="btn btn-cyan btn-xl">Apply as trainer</a>
          <a routerLink="/catalogue" class="btn btn-ghost btn-lg">Explore courses</a>
        </div>
      </div>

      <div class="glass-card-elevated p-6">
        <div class="grid grid-cols-2 gap-4">
          @for(stat of stats; track stat.label){
            <div class="p-4 rounded-xl border" style="background:var(--bg-glass);border-color:var(--border-subtle)">
              <div class="w-9 h-9 rounded-xl flex items-center justify-center mb-2 text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)"><app-icon [name]="stat.icon" [size]="20"></app-icon></div>
              <div class="font-display text-2xl font-black text-[var(--text-primary)]">{{stat.value}}</div>
              <div class="text-xs text-[var(--text-muted)]">{{stat.label}}</div>
            </div>
          }
        </div>
      </div>
    </div>
  </section>

  <section class="py-20 border-y" style="border-color:var(--border-subtle);background:rgba(255,255,255,0.01)">
    <div class="max-w-7xl mx-auto px-6">
      <div class="text-center mb-12">
        <span class="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-cyan)]">Workflow</span>
        <h2 class="font-display text-3xl font-bold text-[var(--text-primary)] mt-2">From application to published course</h2>
      </div>
      <div class="grid md:grid-cols-4 gap-4">
        @for(step of steps; track step.title){
          <div class="glass-card p-5">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-[var(--accent-violet)]" style="background:rgba(124,58,237,0.14)"><app-icon [name]="step.icon" [size]="20"></app-icon></div>
            <div class="font-bold text-[var(--text-primary)] mb-2">{{step.title}}</div>
            <p class="text-sm leading-relaxed text-[var(--text-secondary)]">{{step.desc}}</p>
          </div>
        }
      </div>
    </div>
  </section>

  <section class="py-20">
    <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-3 gap-5">
      @for(feature of features; track feature.title){
        <div class="p-7 rounded-2xl border" style="background:var(--bg-glass);border-color:var(--border-subtle)">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)"><app-icon [name]="feature.icon" [size]="24"></app-icon></div>
          <h3 class="font-display text-xl font-bold text-[var(--text-primary)] mb-2">{{feature.title}}</h3>
          <p class="text-sm leading-relaxed text-[var(--text-secondary)]">{{feature.desc}}</p>
        </div>
      }
    </div>
  </section>
</div>`
})
export class ForTrainersComponent {
  stats = [
    { icon: 'users', value: '24K+', label: 'active learners' },
    { icon: 'book', value: '840+', label: 'courses on platform' },
    { icon: 'certificate', value: '4.8', label: 'average rating' },
    { icon: 'message', value: '<24h', label: 'student reply target' },
  ];

  steps = [
    { icon: 'user', title: 'Apply', desc: 'Submit your trainer profile and teaching assessment.' },
    { icon: 'alert', title: 'Wait for approval', desc: 'Your account remains pending until an admin approves it.' },
    { icon: 'plus', title: 'Create courses', desc: 'Build lessons, resources, objectives, and pricing.' },
    { icon: 'check', title: 'Launch', desc: 'Publish after admin review and start teaching learners.' },
  ];

  features = [
    { icon: 'chart', title: 'Trainer analytics', desc: 'Track enrollments, revenue, completion, and engagement from your dashboard.' },
    { icon: 'check', title: 'Review workflow', desc: 'Grade assignments and give feedback from a single pending-review queue.' },
    { icon: 'message', title: 'Messaging', desc: 'Keep every learner conversation visible through the shared message center.' },
  ];
}

