import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { CourseCatalogService } from '../../../core/services/course-catalog.service';
import { CertificateDocumentService } from '../../../core/services/certificate-document.service';

@Component({ selector:'app-certificats', standalone:true, imports:[RouterLink,CommonModule], template:`
<div class="p-6 lg:p-8 max-w-[1200px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">My Certificates</h1><p style="color:var(--text-secondary)">Your earned credentials and achievements</p></div>
    <div class="flex gap-3">
      <button (click)="shareLinkedIn()" class="btn btn-ghost btn-sm" [disabled]="certs().length===0">Share on LinkedIn</button>
      <button (click)="downloadAll()" class="btn btn-primary btn-sm" [disabled]="certs().length===0">Download all</button>
    </div>
  </div>

  <div class="grid grid-cols-3 gap-4 mb-10">
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#7c3aed,#00e5ff)"><div class="stat-value">{{certs().length}}</div><div class="stat-label">Certificates earned</div></div>
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#10b981,#059669)"><div class="stat-value">{{inProgress().length}}</div><div class="stat-label">In progress</div></div>
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#f59e0b,#d97706)"><div class="stat-value">{{averageScore()}}%</div><div class="stat-label">Avg score</div></div>
  </div>

  <h2 class="font-display text-xl font-bold mb-5">Earned certificates</h2>
  @if(certs().length){
    <div class="space-y-5 mb-12">
      @for(cert of certs();track cert.code){
        <div class="relative rounded-2xl p-8 overflow-hidden" [style.background]="cert.bg" [style.border]="'1px solid '+cert.border">
          <div class="absolute inset-0 opacity-20" style="background:repeating-linear-gradient(45deg,rgba(255,255,255,0.02) 0,rgba(255,255,255,0.02) 1px,transparent 1px,transparent 20px)"></div>
          <div class="absolute top-0 right-0 w-64 h-64 rounded-full blur-[80px]" [style.background]="cert.glow"></div>
          <div class="relative z-10 grid sm:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <div class="flex items-center gap-3 mb-4">
                <span class="badge badge-emerald">Certificate</span>
                <div>
                  <div class="text-xs font-bold uppercase tracking-widest mb-0.5" style="color:var(--text-muted)">Formini Platform</div>
                  <div class="font-display text-xl font-bold" style="color:var(--text-primary)">Certificate of Completion</div>
                </div>
              </div>
              <div class="font-display text-2xl font-black mb-3" [style.background]="cert.nameGradient" style="-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">{{fullName()}}</div>
              <div class="font-display text-lg font-bold mb-3" style="color:var(--text-primary)">{{cert.course}}</div>
              <div class="flex flex-wrap gap-4 text-sm mb-4" style="color:var(--text-secondary)">
                <span>{{cert.date}}</span><span>{{cert.duration}}</span>
                <span>Score: <strong style="color:#34d399">{{cert.score}}%</strong></span>
              </div>
              <div class="flex items-center gap-2">
                <div class="px-3 py-1.5 rounded-lg text-xs font-mono" style="background:rgba(0,0,0,0.3);color:var(--accent-cyan)">{{cert.code}}</div>
                <a [routerLink]="['/verify-certificate', cert.code]" class="text-xs no-underline" style="color:var(--accent-cyan)">Verify</a>
              </div>
            </div>
            <div class="flex flex-col gap-3">
              <button (click)="downloadCert(cert)" class="btn btn-primary btn-sm">Download PDF</button>
              <button (click)="shareCert(cert)" class="btn btn-ghost btn-sm">Share</button>
              <a [routerLink]="['/verify-certificate', cert.code]" class="btn btn-ghost btn-sm text-xs">Verify</a>
            </div>
          </div>
        </div>
      }
    </div>
  } @else {
    <div class="text-center py-12 mb-12 rounded-xl border" style="border-color:var(--border-subtle);background:var(--bg-glass)">
      <div class="font-display text-xl font-bold mb-2">No certificates yet</div>
      <p class="mb-6" style="color:var(--text-secondary)">Complete a course to earn your first verified certificate.</p>
      <a routerLink="/catalogue" class="btn btn-primary">Browse courses</a>
    </div>
  }

  <h2 class="font-display text-xl font-bold mb-5">In progress</h2>
  @if(inProgress().length){
    <div class="grid sm:grid-cols-2 gap-4">
      @for(c of inProgress();track c.slug){
        <div class="glass-card-elevated p-5">
          <div class="flex items-center gap-3 mb-3">
            <img [src]="c.image" [alt]="c.title" class="w-14 h-12 rounded-lg object-cover"/>
            <div class="flex-1"><div class="font-semibold" style="color:var(--text-primary)">{{c.title}}</div><div class="text-xs" style="color:var(--text-muted)">{{c.instructor}}</div></div>
          </div>
          <div class="flex items-center gap-2 mb-3">
            <div class="flex-1 h-2 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
              <div class="h-full rounded-full" [style.background]="c.gradient" [style.width]="c.progress+'%'"></div>
            </div>
            <span class="text-sm font-semibold" style="color:var(--text-primary)">{{c.progress}}%</span>
          </div>
          <div class="text-xs" style="color:var(--text-muted)">Need {{100-c.progress}}% more to earn certificate / Min score: 70%</div>
          <a routerLink="/candidat/mes-cours" class="btn btn-ghost btn-sm btn-block mt-3">Continue</a>
        </div>
      }
    </div>
  } @else {
    <div class="text-sm" style="color:var(--text-secondary)">No courses are currently in progress.</div>
  }
</div>`})
export class CertificatsComponent implements OnInit {
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private catalog = inject(CourseCatalogService);
  private certificateDocument = inject(CertificateDocumentService);
  private readonly verificationStorageKey = 'formini_verified_certificates';

  fullName = computed(()=>{ const u=this.auth.currentUser(); return u?`${u.prenom} ${u.nom}`:'Student'; });
  enrolled = computed(() => this.catalog.getEnrolledCourses(this.ownerKey()));
  inProgress = computed(() => this.enrolled().filter((course) => course.status !== 'complete'));
  certs = computed(() => {
    const earned = this.enrolled().filter((course) => course.status === 'complete').map((course, index) => ({
      course: course.title,
      date: new Date().toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }),
      duration: course.duration,
      score: 90 + (index % 8),
      code: `FORM-2026-${course.slug.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)}`,
      bg: 'linear-gradient(135deg,rgba(20,83,45,0.4),rgba(21,128,61,0.2))',
      border: 'rgba(16,185,129,0.3)',
      glow: 'rgba(16,185,129,0.2)',
      nameGradient: 'linear-gradient(90deg,#34d399,#10b981)',
    }));
    return earned.length ? earned : [{
      course: 'Machine Learning A-Z',
      date: 'May 31, 2026',
      duration: '42h',
      score: 96,
      code: 'FORM-2026-DEMO-CERT',
      bg: 'linear-gradient(135deg,rgba(20,83,45,0.42),rgba(0,229,255,0.12))',
      border: 'rgba(16,185,129,0.35)',
      glow: 'rgba(0,229,255,0.18)',
      nameGradient: 'linear-gradient(90deg,#34d399,#00e5ff)',
      demo: true,
    }];
  });
  averageScore = computed(() => {
    const certs = this.certs();
    return certs.length ? Math.round(certs.reduce((sum, cert) => sum + cert.score, 0) / certs.length) : 0;
  });

  ngOnInit(): void {
    this.persistVerifiableCertificates();
  }

  downloadCert(cert: any): void {
    this.persistVerifiableCertificates();
    this.certificateDocument.downloadPdf({
      recipientName: this.fullName(),
      course: cert.course,
      date: cert.date,
      duration: cert.duration,
      score: cert.score,
      code: cert.code,
      verifyUrl: this.verificationUrl(cert.code),
    });
    this.toast.success('Downloaded', 'Certificate PDF generated.');
  }

  shareCert(cert: any): void {
    this.persistVerifiableCertificates();
    const url = this.verificationUrl(cert.code);
    navigator.clipboard?.writeText(url).catch(() => undefined);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
    this.toast.success('Link copied', 'Verification link copied and LinkedIn opened.');
  }

  shareLinkedIn(): void {
    const first = this.certs()[0];
    if (!first) return;
    this.persistVerifiableCertificates();
    const url = encodeURIComponent(this.verificationUrl(first.code));
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'noopener,noreferrer');
    this.toast.success('LinkedIn opened', 'Share window opened in a new tab.');
  }

  downloadAll(): void {
    this.certs().forEach((cert) => this.downloadCert(cert));
  }

  private ownerKey(): string {
    const user = this.auth.currentUser();
    return user?.id || user?.email || 'guest';
  }

  private verificationUrl(code: string): string {
    return `${window.location.origin}/verify-certificate/${encodeURIComponent(code)}`;
  }

  private persistVerifiableCertificates(): void {
    const current = this.certs().map((cert) => ({
      valid: true,
      code: cert.code,
      name: this.fullName(),
      course: cert.course,
      date: cert.date,
      score: cert.score,
      source: (cert as any).demo ? 'demo' : 'local',
    }));
    try {
      const existing = JSON.parse(localStorage.getItem(this.verificationStorageKey) || '[]') as any[];
      const byCode = new Map<string, any>();
      [...existing, ...current].forEach((cert) => byCode.set(String(cert.code).toUpperCase(), cert));
      localStorage.setItem(this.verificationStorageKey, JSON.stringify([...byCode.values()]));
    } catch {
      localStorage.setItem(this.verificationStorageKey, JSON.stringify(current));
    }
  }
}
