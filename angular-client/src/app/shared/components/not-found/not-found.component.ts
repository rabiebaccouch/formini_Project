import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center p-6">
      <div class="bg-mesh"></div>
      <div class="text-center relative z-10 animate-fade-up">
        <div class="font-display text-[8rem] font-black gradient-text leading-none mb-6">404</div>
        <h2 class="font-display text-2xl font-bold text-[var(--text-primary)] mb-4">Page not found</h2>
        <p class="text-[var(--text-secondary)] mb-8 max-w-md mx-auto">The page you're looking for doesn't exist or has been moved.</p>
        <div class="flex gap-3 justify-center flex-wrap">
          <a routerLink="/" class="btn btn-primary btn-lg"> Go home</a>
          <a routerLink="/catalogue" class="btn btn-ghost btn-lg"> Browse courses</a>
        </div>
      </div>
    </div>
  `,
})
export class NotFoundComponent {}
