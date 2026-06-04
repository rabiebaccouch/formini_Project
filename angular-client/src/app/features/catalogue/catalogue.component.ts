import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CourseCatalogItem, CourseCatalogService } from '../../core/services/course-catalog.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({ selector:'app-catalogue', standalone:true, imports:[RouterLink,CommonModule,FormsModule,IconComponent],
template:`
<div class="min-h-screen bg-[var(--bg-void)]">
  <div class="bg-mesh"></div>
  <nav class="navbar scrolled">
    <div class="max-w-7xl mx-auto px-6 flex items-center gap-6 w-full h-full">
      <a routerLink="/" class="flex items-center gap-2.5 no-underline flex-shrink-0">
        <img src="assets/formini-logo.png" alt="Formini" class="h-10 w-auto"/>
      </a>
      <div class="flex-1"></div>
      <a routerLink="/for-trainers" class="btn btn-ghost btn-sm">For Trainers</a>
      @if(auth.isAuthenticated){
        <div class="relative">
          <button (click)="menuOpen.set(!menuOpen())" class="btn btn-primary btn-sm">Menu</button>
          @if(menuOpen()){
            <div class="absolute right-0 top-11 w-52 rounded-xl border p-2 shadow-2xl z-20" style="background:var(--bg-elevated);border-color:var(--border-subtle)">
              <a [routerLink]="dashboardLink()" class="block px-3 py-2 rounded-lg text-sm no-underline text-[var(--text-primary)] hover:bg-[var(--bg-glass)]">Dashboard</a>
              @if(auth.userRole==='CANDIDAT'){
                <a routerLink="/candidat/mes-cours" class="block px-3 py-2 rounded-lg text-sm no-underline text-[var(--text-primary)] hover:bg-[var(--bg-glass)]">My Courses</a>
                <a routerLink="/candidat/wishlist" class="block px-3 py-2 rounded-lg text-sm no-underline text-[var(--text-primary)] hover:bg-[var(--bg-glass)]">Wishlist</a>
                <a routerLink="/candidat/messages" class="block px-3 py-2 rounded-lg text-sm no-underline text-[var(--text-primary)] hover:bg-[var(--bg-glass)]">Messages</a>
              }
              @if(auth.userRole==='FORMATEUR'){
                <a routerLink="/formateur/mes-cours" class="block px-3 py-2 rounded-lg text-sm no-underline text-[var(--text-primary)] hover:bg-[var(--bg-glass)]">Trainer Courses</a>
                <a routerLink="/formateur/messages" class="block px-3 py-2 rounded-lg text-sm no-underline text-[var(--text-primary)] hover:bg-[var(--bg-glass)]">Messages</a>
              }
              @if(auth.userRole==='ADMIN'){
                <a routerLink="/admin/dashboard" class="block px-3 py-2 rounded-lg text-sm no-underline text-[var(--text-primary)] hover:bg-[var(--bg-glass)]">Admin Dashboard</a>
              }
            </div>
          }
        </div>
      }@else{
        <a routerLink="/auth/login" class="btn btn-ghost btn-sm">Sign in</a>
        <a routerLink="/auth/register" class="btn btn-primary btn-sm">Get started</a>
      }
    </div>
  </nav>

  <div class="max-w-7xl mx-auto px-6 pt-28 pb-16 relative z-10">
    <div class="text-center mb-10">
      <h1 class="font-display text-[clamp(2rem,4vw,3rem)] font-bold text-[var(--text-primary)] mb-4">Browse <span class="gradient-text">{{courses.length}} Courses</span></h1>
      <p class="text-[var(--text-secondary)] mb-8">Expert-crafted, industry-relevant content across practical disciplines</p>
      <div class="max-w-xl mx-auto flex items-center gap-3 px-5 py-3.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-full focus-within:border-[var(--accent-cyan)] focus-within:shadow-[0_0_0_3px_rgba(0,229,255,0.08)] transition-all">
        <app-icon name="search" [size]="18" class="text-[var(--text-muted)]"></app-icon>
        <input [(ngModel)]="search" type="text" placeholder="Search courses, topics, instructors" class="flex-1 bg-transparent border-none outline-none text-[var(--text-primary)] placeholder-[var(--text-muted)] text-base"/>
      </div>
    </div>

    <div class="flex flex-wrap gap-2 mb-6">
      @if(selectedCat){<span class="flex items-center gap-1.5 px-3 py-1 bg-[rgba(124,58,237,0.1)] border border-[rgba(124,58,237,0.25)] rounded-full text-xs text-[#a78bfa] font-semibold">{{selectedCat}} <button (click)="selectedCat=''" class="hover:text-white">&times;</button></span>}
      @if(selectedLevel){<span class="flex items-center gap-1.5 px-3 py-1 bg-[rgba(0,229,255,0.1)] border border-[rgba(0,229,255,0.25)] rounded-full text-xs text-[var(--accent-cyan)] font-semibold">{{selectedLevel}} <button (click)="selectedLevel=''" class="hover:text-white">&times;</button></span>}
      @if(minRating){<span class="flex items-center gap-1.5 px-3 py-1 bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.25)] rounded-full text-xs text-[var(--accent-amber)] font-semibold">{{minRating}}+ rating <button (click)="minRating=0" class="hover:text-white">&times;</button></span>}
      @if(hasFilters()){<button (click)="clearFilters()" class="btn btn-ghost btn-sm"><app-icon name="x" [size]="14"></app-icon>Clear filters</button>}
    </div>

    <div class="grid lg:grid-cols-[260px_1fr] gap-8">
      <aside>
        <div class="glass-card-elevated p-5 mb-4">
          <div class="font-bold text-[var(--text-primary)] mb-3 uppercase tracking-wider text-xs">Category</div>
          @for(c of categories;track c){<label class="flex items-center gap-2.5 py-2 cursor-pointer text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"><input type="radio" name="cat" [value]="c" [(ngModel)]="selectedCat" class="accent-[var(--accent-violet)]"/>{{c}}</label>}
        </div>
        <div class="glass-card-elevated p-5 mb-4">
          <div class="font-bold text-[var(--text-primary)] mb-3 uppercase tracking-wider text-xs">Level</div>
          @for(l of levels;track l){<label class="flex items-center gap-2.5 py-2 cursor-pointer text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"><input type="radio" name="level" [value]="l" [(ngModel)]="selectedLevel" class="accent-[var(--accent-violet)]"/>{{l}}</label>}
        </div>
        <div class="glass-card-elevated p-5">
          <div class="font-bold text-[var(--text-primary)] mb-3 uppercase tracking-wider text-xs">Minimum Rating</div>
          @for(r of [4.5,4.0,3.5];track r){<label class="flex items-center gap-2.5 py-2 cursor-pointer text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"><input type="radio" name="rating" [value]="r" [(ngModel)]="minRating" class="accent-[var(--accent-violet)]"/>{{r}}+ stars</label>}
        </div>
      </aside>

      <div>
        <div class="flex items-center justify-between gap-4 flex-wrap mb-5">
          <span class="text-sm text-[var(--text-secondary)]"><strong class="text-[var(--text-primary)]">{{filteredCourses().length}}</strong> courses found</span>
          <select [(ngModel)]="sortBy" class="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] rounded-lg px-3 py-2 outline-none cursor-pointer">
            <option value="popular">Most popular</option>
            <option value="rating">Highest rated</option>
            <option value="newest">Newest</option>
            <option value="duration">Shortest duration</option>
          </select>
        </div>
        <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          @for(c of filteredCourses();track c.slug){
            <div class="course-card" [routerLink]="['/cours',c.slug]">
              <div class="h-40 relative overflow-hidden">
                <img [src]="c.image" [alt]="c.title" class="absolute inset-0 w-full h-full object-cover"/>
                <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                @if(c.bestseller){<span class="absolute top-3 left-3 badge badge-violet text-[0.65rem]">Bestseller</span>}
              </div>
              <div class="p-5">
                <div class="text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan)] mb-1.5">{{c.category}}</div>
                <div class="font-display font-bold text-[var(--text-primary)] leading-snug mb-2 truncate-2 text-sm">{{c.title}}</div>
                <div class="text-xs text-[var(--text-muted)] mb-3">{{c.duration}} / {{c.level}} / {{c.lessons}} lessons</div>
                <div class="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                  <div class="flex items-center gap-1 text-sm"><app-icon name="star" [size]="14" class="text-[#fbbf24]"></app-icon><span class="font-semibold text-[var(--text-primary)]">{{c.rating}}</span><span class="text-[var(--text-muted)] text-xs">({{c.reviews}})</span></div>
                  <div class="flex items-center gap-2">
                    <button (click)="toggleWishlist(c.slug,$event)" class="btn btn-ghost btn-sm text-xs" [style.color]="isWishlisted(c.slug)?'#f43f5e':'var(--text-muted)'">{{isWishlisted(c.slug)?'Saved':'Save'}}</button>
                    <span class="text-sm font-bold text-[var(--accent-emerald)]">{{c.price===0?'Free':'$'+c.price}}</span>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
        @if(filteredCourses().length===0){
          <div class="text-center py-20"><div class="font-display text-xl font-bold text-[var(--text-primary)] mb-2">No courses found</div><p class="text-[var(--text-secondary)]">Try different keywords or clear the filters.</p></div>
        }
      </div>
    </div>
  </div>
</div>`})
export class CatalogueComponent implements OnInit {
  auth = inject(AuthService);
  private catalog = inject(CourseCatalogService);
  private route = inject(ActivatedRoute);

  search = '';
  selectedCat = '';
  selectedLevel = '';
  minRating = 0;
  sortBy: 'popular' | 'rating' | 'newest' | 'duration' = 'popular';
  menuOpen = signal(false);
  wishlist = signal<string[]>(this.readWishlist());

  courses = this.catalog.allCourses();
  categories = Array.from(new Set(this.courses.map((course) => course.category))).sort();
  levels = Array.from(new Set(this.courses.map((course) => course.level)));

  ngOnInit(): void {
    const category = this.route.snapshot.queryParamMap.get('categorie');
    if (category) {
      this.selectedCat = this.categories.find((item) => this.slugify(item) === category) || '';
    }
  }

  filteredCourses(): CourseCatalogItem[] {
    const q = this.search.trim().toLowerCase();
    const filtered = this.courses.filter((course) =>
      (!q || course.title.toLowerCase().includes(q) || course.category.toLowerCase().includes(q) || course.instructor.toLowerCase().includes(q)) &&
      (!this.selectedCat || course.category === this.selectedCat) &&
      (!this.selectedLevel || course.level === this.selectedLevel) &&
      (!this.minRating || course.rating >= Number(this.minRating))
    );
    return [...filtered].sort((a, b) => {
      if (this.sortBy === 'rating') return b.rating - a.rating;
      if (this.sortBy === 'duration') return this.hours(a.duration) - this.hours(b.duration);
      if (this.sortBy === 'newest') return Number(b.id) - Number(a.id);
      return this.reviewCount(b.reviews) - this.reviewCount(a.reviews);
    });
  }

  hasFilters(): boolean {
    return Boolean(this.search.trim() || this.selectedCat || this.selectedLevel || this.minRating);
  }

  clearFilters(): void {
    this.search = '';
    this.selectedCat = '';
    this.selectedLevel = '';
    this.minRating = 0;
  }

  dashboardLink(): string {
    const map: Record<string, string> = {
      CANDIDAT: '/candidat/dashboard',
      FORMATEUR: '/formateur/dashboard',
      ADMIN: '/admin/dashboard',
    };
    return map[this.auth.userRole] ?? '/';
  }

  isWishlisted(slug: string): boolean {
    return this.wishlist().includes(slug);
  }

  toggleWishlist(slug: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const list = this.isWishlisted(slug)
      ? this.wishlist().filter((item) => item !== slug)
      : [...this.wishlist(), slug];
    this.wishlist.set(list);
    localStorage.setItem('wishlist', JSON.stringify(list));
  }

  private hours(duration: string): number {
    return Number.parseFloat(duration) || 0;
  }

  private reviewCount(value: string): number {
    return value.endsWith('k') ? Number.parseFloat(value) * 1000 : Number.parseFloat(value) || 0;
  }

  private slugify(value: string): string {
    return value.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/&/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  private readWishlist(): string[] {
    try { return JSON.parse(localStorage.getItem('wishlist') || '[]'); } catch { return []; }
  }
}
