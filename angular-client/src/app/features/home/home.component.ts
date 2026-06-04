import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { CourseCatalogService } from '../../core/services/course-catalog.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { CountUpDirective } from '../../shared/directives/count-up.directive';

@Component({
  selector:'app-home', standalone:true, imports:[RouterLink,CommonModule,NavbarComponent,IconComponent,CountUpDirective],
  template:`
<div class="home-page-shell min-h-screen bg-[var(--bg-void)] overflow-x-hidden">
  <div class="home-splash" aria-hidden="true">
    <img src="assets/formini-logo.png" alt="" class="home-splash-logo"/>
  </div>
  <div class="bg-mesh"></div>
  <app-navbar/>

  <section class="home-hero relative min-h-[calc(100vh-70px)] flex items-center pt-20 pb-14 overflow-hidden">
    <div class="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-16 items-center">
      <div class="relative z-10 page-animate">
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-[#a78bfa] bg-[rgba(124,58,237,0.1)] border border-[rgba(124,58,237,0.2)] mb-7"><app-icon name="sparkles" [size]="16"></app-icon>Premium learning workspace</div>
        <h1 class="font-display text-[clamp(2.75rem,6vw,5rem)] font-black leading-[1.08] text-[var(--text-primary)] mb-6">Learn faster with<br/><span class="gradient-text">courses that move.</span></h1>
        <p class="text-[1.125rem] text-[var(--text-secondary)] leading-relaxed max-w-lg mb-8">A focused LMS for learners, trainers, and admins with rich dashboards, verified certificates, real messaging, and course workflows that feel connected.</p>
        <div class="home-hero-stats grid grid-cols-3 gap-0 mb-10 max-w-[660px]">
          <div class="home-hero-stat"><div class="font-display text-3xl font-black text-[var(--text-primary)] animated-counter" [appCountUp]="24" countSuffix="K+" [countDelay]="950">24K+</div><div class="text-sm text-[var(--text-muted)] mt-1">Active learners</div></div>
          <div class="home-hero-stat"><div class="font-display text-3xl font-black text-[var(--text-primary)] animated-counter" [appCountUp]="courseCountNumber" countSuffix="+" [countDelay]="1100">{{courseCount}}</div><div class="text-sm text-[var(--text-muted)] mt-1">Expert courses</div></div>
          <div class="home-hero-stat"><div class="font-display text-3xl font-black text-[var(--text-primary)] animated-counter" [appCountUp]="97" countSuffix="%" [countDelay]="1250">97%</div><div class="text-sm text-[var(--text-muted)] mt-1">Satisfaction</div></div>
        </div>
        <div class="flex items-center gap-4 flex-wrap">
          <a routerLink="/auth/register" class="btn btn-cyan btn-xl"><app-icon name="plus" [size]="18"></app-icon>Start learning free</a>
          <a routerLink="/catalogue" class="btn btn-ghost btn-lg"><app-icon name="search" [size]="18"></app-icon>Browse courses</a>
        </div>
      </div>
      <div class="hidden lg:block page-animate">
        <div class="home-showcase">
          <div class="home-showcase-main">
            <div class="home-showcase-media">
              <img [src]="featuredCourses[0].image" alt="Machine learning course"/>
              <span class="badge badge-violet">Live path</span>
            </div>
            <div class="home-showcase-body">
              <div class="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-cyan)] mb-2">Course momentum</div>
              <h3 class="font-display text-2xl font-black text-[var(--text-primary)] mb-3">ML Masterclass</h3>
              <div class="flex items-center justify-between text-sm mb-2"><span class="text-[var(--text-secondary)]">Average completion</span><strong class="text-[var(--text-primary)]">78%</strong></div>
              <div class="h-2 rounded-full overflow-hidden bg-[var(--bg-elevated)]"><div class="h-full w-[78%] rounded-full bg-gradient-to-r from-[var(--accent-violet)] via-[var(--accent-cyan)] to-[var(--accent-emerald)]"></div></div>
            </div>
          </div>
          <div class="home-showcase-grid">
            <div class="home-showcase-tile">
              <span class="home-showcase-icon text-[#fbbf24]" style="background:rgba(245,158,11,0.12)"><app-icon name="star" [size]="21"></app-icon></span>
              <div><div class="text-xs font-bold text-[#fbbf24]">Badge unlocked</div><div class="text-sm font-semibold text-[var(--text-primary)]">7-Day Streak</div></div>
            </div>
            <div class="home-showcase-tile">
              <span class="home-showcase-icon text-[#34d399]" style="background:rgba(16,185,129,0.12)"><app-icon name="certificate" [size]="21"></app-icon></span>
              <div><div class="text-xs text-[var(--text-muted)]">Certificate issued</div><div class="text-sm font-semibold text-[var(--text-primary)]">Python for Data Science</div><div class="text-xs text-[#34d399]">Score: 96%</div></div>
            </div>
          </div>
          <div class="home-showcase-footer">
            <div><strong [appCountUp]="186" [countDelay]="1050">186</strong><span>lessons tracked</span></div>
            <div><strong [appCountUp]="42" [countDelay]="1200">42</strong><span>skills mapped</span></div>
            <div><strong [appCountUp]="4.9" [countDecimals]="1" [countDelay]="1350">4.9</strong><span>learner rating</span></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="home-mini-course-marquee py-5 border-y border-[var(--border-subtle)] overflow-hidden">
    <div class="home-mini-course-track">
      @for(c of featuredCourses.concat(featuredCourses);track $index){
        <a [routerLink]="['/cours',c.slug]" class="home-mini-course no-underline">
          <span class="home-mini-course-icon"><app-icon [name]="courseIcon(c.category)" [size]="20"></app-icon></span>
          <span>
            <strong>{{c.title}}</strong>
            <small>{{c.category}} / {{c.duration}}</small>
          </span>
        </a>
      }
    </div>
  </div>

  <section class="py-24">
    <div class="max-w-7xl mx-auto px-6">
      <div class="text-center mb-14">
        <span class="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-cyan)] mb-3 block">Disciplines</span>
        <h2 class="font-display text-[clamp(2rem,4vw,3rem)] font-bold text-[var(--text-primary)] mb-4">Explore every discipline</h2>
        <p class="text-[var(--text-secondary)] max-w-lg mx-auto">From code to creativity, engineering to entrepreneurship.</p>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        @for(cat of categories;track cat.slug){
          <a [routerLink]="['/catalogue']" [queryParams]="{categorie:cat.slug}" class="group flex flex-col items-center gap-2.5 p-4 rounded-2xl bg-[var(--bg-glass)] border border-[var(--border-subtle)] hover:border-[rgba(0,229,255,0.3)] hover:bg-[rgba(0,229,255,0.03)] transition-all no-underline">
            <span class="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)"><app-icon [name]="cat.icon" [size]="20"></app-icon></span>
            <span class="text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--accent-cyan)] text-center transition-colors">{{cat.name}}</span>
          </a>
        }
      </div>
    </div>
  </section>

  <section class="py-24 bg-[rgba(255,255,255,0.01)] border-y border-[var(--border-subtle)] overflow-hidden">
    <div class="max-w-7xl mx-auto px-6 mb-8">
      <div class="flex items-end justify-between mb-10">
        <div><span class="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-cyan)] mb-2 block">Popular</span><h2 class="font-display text-3xl font-bold text-[var(--text-primary)]">Trending right now</h2></div>
        <a routerLink="/catalogue" class="btn btn-ghost btn-sm">View all</a>
      </div>
    </div>
      <div class="flex gap-5 overflow-x-auto pb-4 no-scrollbar">
        @for(c of featuredCourses;track c.id){
          <div class="course-card flex-shrink-0 w-72" [routerLink]="['/cours',c.slug]">
            <div class="h-40 relative overflow-hidden">
              <img [src]="c.image" [alt]="c.title" class="absolute inset-0 w-full h-full object-cover"/>
              <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"></div>
              @if(c.bestseller){<span class="absolute top-3 left-3 badge badge-violet text-[0.65rem]">Bestseller</span>}
            </div>
            <div class="p-5">
              <div class="text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan)] mb-1.5">{{c.category}}</div>
              <div class="font-display font-bold text-[var(--text-primary)] leading-snug mb-2 truncate-2">{{c.title}}</div>
              <div class="text-xs text-[var(--text-muted)] mb-3">{{c.duration}} / {{c.level}}</div>
              <div class="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <div class="flex items-center gap-1 text-sm"><app-icon name="star" [size]="14" class="text-[#fbbf24]"></app-icon><span class="font-semibold text-[var(--text-primary)]">{{c.rating}}</span><span class="text-[var(--text-muted)] text-xs">({{c.reviews}})</span></div>
                <span class="text-sm font-bold text-[var(--accent-emerald)]">{{c.price===0?'Free':'$'+c.price}}</span>
              </div>
            </div>
          </div>
        }
      </div>
  </section>

  <section class="py-24">
    <div class="max-w-7xl mx-auto px-6">
      <div class="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 items-stretch">
        <div class="home-support-intro rounded-[28px] p-8 border border-[var(--border-subtle)]">
          <span class="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-cyan)] mb-3 block">Support pages</span>
          <h2 class="font-display text-3xl font-black text-[var(--text-primary)] mb-4">Useful paths from the first screen</h2>
          <p class="text-[var(--text-secondary)] leading-relaxed mb-6">Students can jump to learning, trainers can publish courses, and admins can keep the platform clean without hunting through menus.</p>
          <a routerLink="/for-trainers" class="btn btn-primary"><app-icon name="briefcase" [size]="17"></app-icon>Trainer workspace</a>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          @for(page of supportPages; track page.title){
            <a [routerLink]="page.link" class="home-support-card no-underline hover-lift">
              <span class="w-11 h-11 rounded-2xl flex items-center justify-center" [style.background]="page.bg" [style.color]="page.color"><app-icon [name]="page.icon" [size]="22"></app-icon></span>
              <div>
                <h3 class="font-display font-bold text-[var(--text-primary)] mb-1">{{page.title}}</h3>
                <p class="text-sm text-[var(--text-secondary)] leading-relaxed">{{page.desc}}</p>
              </div>
            </a>
          }
        </div>
      </div>
    </div>
  </section>

  <section class="py-24" id="features">
    <div class="max-w-7xl mx-auto px-6">
      <div class="text-center mb-14">
        <span class="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-cyan)] mb-2 block">Features</span>
        <h2 class="font-display text-[clamp(2rem,4vw,3rem)] font-bold text-[var(--text-primary)]">Everything you need to learn and grow</h2>
      </div>
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        @for(f of features;track f.title){
          <div class="p-8 rounded-[20px] bg-[var(--bg-glass)] border border-[var(--border-subtle)] hover:border-[rgba(255,255,255,0.1)] hover:-translate-y-1 transition-all">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center mb-5 text-[var(--accent-cyan)]" [style.background]="f.bg"><app-icon [name]="f.icon" [size]="24"></app-icon></div>
            <h3 class="font-display font-bold text-lg text-[var(--text-primary)] mb-3">{{f.title}}</h3>
            <p class="text-sm text-[var(--text-secondary)] leading-relaxed">{{f.desc}}</p>
          </div>
        }
      </div>
    </div>
  </section>

  <section class="py-20">
    <div class="max-w-7xl mx-auto px-6">
      <div class="relative rounded-[2rem] p-16 text-center overflow-hidden bg-gradient-to-br from-[rgba(124,58,237,0.15)] to-[rgba(0,229,255,0.08)] border border-[rgba(124,58,237,0.25)]">
        <div class="relative z-10">
          <h2 class="font-display text-[clamp(2rem,5vw,3.5rem)] font-black text-[var(--text-primary)] mb-5">Your next skill is one click away</h2>
          <p class="text-[var(--text-secondary)] text-lg mb-10 max-w-lg mx-auto">Join learners building practical skills with expert-led courses.</p>
          <div class="flex gap-4 justify-center flex-wrap">
            <a routerLink="/auth/register" class="btn btn-cyan btn-xl">Create free account</a>
            <a routerLink="/catalogue" class="btn btn-ghost btn-lg">Browse courses</a>
          </div>
          <p class="text-xs text-[var(--text-muted)] mt-6">No credit card required / cancel anytime</p>
        </div>
      </div>
    </div>
  </section>

  <footer class="bg-[var(--bg-deep)] border-t border-[var(--border-subtle)] py-16">
    <div class="max-w-7xl mx-auto px-6">
      <div class="grid md:grid-cols-4 gap-12 mb-12">
        <div>
          <div class="flex items-center gap-2.5 mb-4"><img src="assets/formini-logo.png" alt="Formini" class="h-9 w-auto"/></div>
          <p class="text-sm text-[var(--text-muted)] leading-relaxed">The forward-looking e-learning platform for ambitious professionals.</p>
        </div>
        @for(col of footerCols;track col.title){
          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-4">{{col.title}}</div>
            <ul class="space-y-2.5 list-none">@for(link of col.links;track link.label){<li><a [routerLink]="link.url" class="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] no-underline transition-colors">{{link.label}}</a></li>}</ul>
          </div>
        }
      </div>
      <div class="border-t border-[var(--border-subtle)] pt-8 flex items-center justify-between flex-wrap gap-4">
        <div class="text-sm text-[var(--text-muted)]">2026 Formini Platform. All rights reserved.</div>
        <div class="flex gap-4">
          <a routerLink="/catalogue" class="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] no-underline">Catalogue</a>
          <a routerLink="/for-trainers" class="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] no-underline">For Trainers</a>
          <a routerLink="/verify-certificate/demo" class="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] no-underline">Verify</a>
        </div>
      </div>
    </div>
  </footer>
</div>
  `
})
export class HomeComponent {
  private catalog = inject(CourseCatalogService);
  featuredCourses = this.catalog.allCourses().slice(0, 5);
  courseCountNumber = this.catalog.allCourses().length;
  courseCount = `${this.courseCountNumber}+`;
  marqueeItems = [
    {icon:'code',label:'Web Development'}, {icon:'brain',label:'Machine Learning'}, {icon:'palette',label:'UI/UX Design'},
    {icon:'shield',label:'Cybersecurity'}, {icon:'cloud',label:'Cloud & DevOps'}, {icon:'database',label:'Data Science'},
    {icon:'book',label:'Python'}, {icon:'phone',label:'Mobile Dev'}, {icon:'sparkles',label:'AI & ML'}, {icon:'megaphone',label:'Marketing'}
  ];
  categories = [
    {icon:'code',name:'Informatique',slug:'informatique'}, {icon:'brain',name:'IA & ML',slug:'ia-ml'}, {icon:'database',name:'Data Science',slug:'data-science'},
    {icon:'shield',name:'Cybersecurity',slug:'cybersecurite'}, {icon:'cloud',name:'Cloud & DevOps',slug:'cloud-devops'}, {icon:'globe',name:'Networks',slug:'reseaux'},
    {icon:'palette',name:'Design',slug:'design'}, {icon:'credit-card',name:'Commerce',slug:'commerce'}, {icon:'building',name:'Civil Engineering',slug:'genie-civil'},
    {icon:'wrench',name:'Mechanical Engineering',slug:'genie-mecanique'}, {icon:'bolt',name:'Electrical Engineering',slug:'genie-electrique'}, {icon:'sparkles',name:'Energy',slug:'energetique'},
    {icon:'calculator',name:'Mathematics',slug:'mathematiques'}, {icon:'atom',name:'Physics',slug:'physique'}, {icon:'briefcase',name:'Business',slug:'business'},
    {icon:'megaphone',name:'Marketing',slug:'marketing'}, {icon:'book',name:'Architecture',slug:'architecture'}, {icon:'message',name:'Languages',slug:'langues'},
  ];
  features = [
    {icon:'book',bg:'rgba(0,229,255,0.12)',title:'HD Video Lessons',desc:'Stream clear video with adaptive quality, captions, and speed control.'},
    {icon:'check',bg:'rgba(124,58,237,0.12)',title:'Interactive Quizzes',desc:'Auto-graded quizzes with instant feedback and detailed explanations.'},
    {icon:'certificate',bg:'rgba(16,185,129,0.12)',title:'Verified Certificates',desc:'QR-verified PDF certificates with unique codes and sharing support.'},
    {icon:'chart',bg:'rgba(245,158,11,0.12)',title:'Progress Analytics',desc:'Visualize your journey with dashboards, streaks, and performance insights.'},
    {icon:'sparkles',bg:'rgba(244,63,94,0.12)',title:'Gamification',desc:'Earn XP, unlock badges, climb leaderboards, and maintain learning streaks.'},
    {icon:'message',bg:'rgba(0,229,255,0.12)',title:'Live Messaging',desc:'Communicate with instructors and peers directly from the platform.'},
  ];
  supportPages = [
    {icon:'search',title:'Course catalogue',desc:'Filter courses by field, level, rating, and duration.',link:'/catalogue',bg:'rgba(0,229,255,0.10)',color:'var(--accent-cyan)'},
    {icon:'certificate',title:'Verify certificates',desc:'Check a certificate code and view credential details.',link:'/verify-certificate/demo',bg:'rgba(16,185,129,0.10)',color:'var(--accent-emerald)'},
    {icon:'briefcase',title:'For trainers',desc:'See how experts publish, manage students, and track revenue.',link:'/for-trainers',bg:'rgba(124,58,237,0.10)',color:'var(--accent-violet)'},
    {icon:'message',title:'Learning support',desc:'Messaging and notifications keep each workflow connected.',link:'/help-center',bg:'rgba(245,158,11,0.10)',color:'var(--accent-amber)'},
  ];
  courseIcon(category: string): string {
    const key = category.toLowerCase();
    if (key.includes('ia') || key.includes('ml')) return 'brain';
    if (key.includes('design')) return 'palette';
    if (key.includes('cyber')) return 'shield';
    if (key.includes('data')) return 'database';
    return 'book';
  }
  footerCols = [
    {title:'Platform',links:[{label:'Course Catalogue',url:'/catalogue'},{label:'Certifications',url:'/verify-certificate/demo'},{label:'Learning Paths',url:'/catalogue'},{label:'For Teams',url:'/auth/register'}]},
    {title:'Company',links:[{label:'For Trainers',url:'/for-trainers'},{label:'Create Account',url:'/auth/register'},{label:'Sign In',url:'/auth/login'},{label:'Admin Portal',url:'/auth/admin'}]},
    {title:'Support',links:[{label:'Help Centre',url:'/help-center'},{label:'Contact us',url:'/help-center'},{label:'Privacy Policy',url:'/help-center'},{label:'Terms of Service',url:'/help-center'}]},
  ];
}
