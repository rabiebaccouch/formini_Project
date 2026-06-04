import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseCatalogService } from '../../../core/services/course-catalog.service';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
<div class="p-6 lg:p-8 max-w-[1200px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div>
      <h1 class="font-display text-3xl font-bold mb-1">Wishlist</h1>
      <p style="color:var(--text-secondary)">Courses you saved for later</p>
    </div>
    <a routerLink="/catalogue" class="btn btn-primary">Browse courses</a>
  </div>

  @if(items().length){
    <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
      @for(c of items();track c.slug){
        <div class="glass-card-elevated overflow-hidden">
          <div class="h-36 relative overflow-hidden">
            <img [src]="c.image" [alt]="c.title" class="absolute inset-0 w-full h-full object-cover"/>
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          </div>
          <div class="p-5">
            <div class="text-xs font-bold uppercase tracking-wider mb-1.5" style="color:var(--accent-cyan)">{{c.category}}</div>
            <div class="font-display font-bold mb-2" style="color:var(--text-primary)">{{c.title}}</div>
            <p class="text-sm min-h-[44px]" style="color:var(--text-secondary)">{{c.description}}</p>
            <div class="flex gap-2 mt-4">
              <a [routerLink]="['/cours', c.slug]" class="btn btn-primary btn-sm flex-1">View course</a>
              <button (click)="remove(c.slug)" class="btn btn-ghost btn-sm">Remove</button>
            </div>
          </div>
        </div>
      }
    </div>
  } @else {
    <div class="text-center py-20">
      <div class="font-display text-xl font-bold mb-2">No saved courses yet</div>
      <p class="mb-6" style="color:var(--text-secondary)">Save courses from the catalogue or course detail page.</p>
      <a routerLink="/catalogue" class="btn btn-cyan">Open catalogue</a>
    </div>
  }
</div>
  `,
})
export class WishlistComponent {
  private catalog = inject(CourseCatalogService);
  items = signal(this.loadItems());

  remove(slug: string): void {
    const saved = this.saved().filter((item) => item !== slug);
    localStorage.setItem('wishlist', JSON.stringify(saved));
    this.items.set(this.loadItems());
  }

  private loadItems() {
    const saved = this.saved();
    return this.catalog.allCourses().filter((course) => saved.includes(course.slug));
  }

  private saved(): string[] {
    try { return JSON.parse(localStorage.getItem('wishlist') || '[]'); } catch { return []; }
  }
}
