import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-admin-project-tests',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-6">
    <div>
      <h1 class="font-display text-3xl font-bold mb-1">Formini Project Tests</h1>
      <p class="text-[var(--text-secondary)]">Run static, frontend, and backend checks from the Formini test GUI.</p>
    </div>
    <div class="flex gap-2 flex-wrap">
      <button type="button" class="btn btn-primary btn-sm" (click)="startRunner()" [disabled]="starting()">
        @if(starting()){<span class="spinner"></span>Starting}
        @else{<app-icon name="play" [size]="15"></app-icon>Start Test Runner}
      </button>
      <button type="button" class="btn btn-ghost btn-sm" (click)="checkRunner()">
        <app-icon name="refresh" [size]="15"></app-icon>Check
      </button>
      <a class="btn btn-ghost btn-sm" href="http://127.0.0.1:9100" target="_blank" rel="noreferrer">
        <app-icon name="arrow-right" [size]="15"></app-icon>Open
      </a>
    </div>
  </div>

  <div class="glass-card-elevated p-4 mb-5">
    <div class="flex items-start gap-3">
      <span class="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)">
        <app-icon name="check" [size]="20"></app-icon>
      </span>
      <div>
        <div class="font-semibold text-[var(--text-primary)] mb-1">Runner URL: {{runnerUrl}}</div>
        <p class="text-sm text-[var(--text-secondary)]">{{statusMessage()}}</p>
        <code class="block mt-3 text-xs p-3 rounded-lg border" style="background:var(--bg-elevated);border-color:var(--border-subtle);color:var(--text-secondary)">cd Formini-Test-Project && node runner_server.js</code>
      </div>
    </div>
  </div>

  <div class="glass-card-elevated overflow-hidden">
    @if(runnerReady()){
      <iframe
        [src]="runnerFrameSafeUrl()"
        title="Formini test runner"
        class="w-full border-0 bg-[#070b14]"
        style="height:calc(100vh - 250px);min-height:620px"
      ></iframe>
    } @else {
      <div class="min-h-[420px] flex flex-col items-center justify-center text-center p-8">
        <app-icon name="play" [size]="34" class="mb-4 text-[var(--accent-cyan)]"></app-icon>
        <div class="font-display text-xl font-bold mb-2">Test runner is not connected yet</div>
        <p class="text-sm max-w-lg mb-5" style="color:var(--text-secondary)">Click <strong>Start Test Runner</strong>. If it still does not start, run the command shown above once, then click Check.</p>
        <button type="button" class="btn btn-primary" (click)="startRunner()" [disabled]="starting()">
          @if(starting()){<span class="spinner"></span>Starting}
          @else{Start Test Runner}
        </button>
      </div>
    }
  </div>
</div>
  `,
})
export class AdminProjectTestsComponent implements OnInit {
  private api = inject(ApiService);
  private sanitizer = inject(DomSanitizer);
  runnerUrl = 'http://127.0.0.1:9100';
  runnerFrameSafeUrl = signal<SafeResourceUrl>(this.sanitizer.bypassSecurityTrustResourceUrl(`${this.runnerUrl}/runner_gui.html`));
  runnerReady = signal(false);
  starting = signal(false);
  statusMessage = signal('Click Start Test Runner to launch the local test GUI.');

  ngOnInit(): void {
    this.checkRunner();
  }

  startRunner(): void {
    this.starting.set(true);
    this.statusMessage.set('Starting runner_server.js...');
    this.api.post<any>('/admin/test-runner/start', {})
      .pipe(catchError(() => {
        this.statusMessage.set('Could not start from the page. Restart the backend, or run the command shown above once.');
        this.detectExistingRunner();
        return of(null);
      }))
      .subscribe((response) => {
        this.starting.set(false);
        const data = response?.data;
        if (!data) return;
        if (data?.url) {
          this.runnerUrl = data.url;
          this.runnerFrameSafeUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(`${data.url}/runner_gui.html`));
        }
        this.runnerReady.set(!!data?.running);
        this.statusMessage.set(data?.running
          ? (data.started ? 'Runner started automatically. You can run tests below.' : 'Runner is already running. You can run tests below.')
          : (data?.error || 'Runner could not be started automatically.'));
      });
  }

  checkRunner(): void {
    this.statusMessage.set('Checking port 9100...');
    this.detectExistingRunner(() => {
      this.runnerReady.set(false);
      this.statusMessage.set('Runner is not running yet. Click Start Test Runner.');
    });
  }

  private detectExistingRunner(onMissing?: () => void): void {
    fetch(`${this.runnerUrl}/api/health`)
      .then((response) => {
        if (!response.ok) {
          onMissing?.();
          return;
        }
        this.runnerReady.set(true);
        this.statusMessage.set('Runner is already running on port 9100. You can run tests below.');
      })
      .catch(() => onMissing?.());
  }
}
