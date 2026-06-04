import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loadingService.isLoading()) {
      <div class="fixed top-0 left-0 right-0 z-[9998] h-0.5 overflow-hidden">
        <div class="h-full animate-[progressBar_1.5s_ease-in-out_infinite_alternate] bg-gradient-to-r from-[var(--accent-violet)] to-[var(--accent-cyan)]"></div>
      </div>
    }
    <style>@keyframes progressBar{0%{width:0;margin-left:0}50%{width:70%;margin-left:15%}100%{width:20%;margin-left:80%}}</style>
  `,
})
export class LoadingSpinnerComponent {
  readonly loadingService = inject(LoadingService);
}
