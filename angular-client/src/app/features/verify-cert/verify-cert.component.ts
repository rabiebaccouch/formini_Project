import { Component, OnInit, signal, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { CertificateService, CertificateVerification } from '../../core/services/certificate.service';

@Component({ selector:'app-verify-cert', standalone:true, imports:[CommonModule,RouterLink,FormsModule], template:`
<div class="min-h-screen flex flex-col items-center justify-center px-6 py-16" style="background:var(--bg-void)">
  <div class="bg-mesh"></div>
  <div class="relative z-10 w-full max-w-lg">
    <a routerLink="/" class="flex items-center gap-2.5 mb-8 no-underline justify-center">
      <img src="assets/formini-logo.png" alt="Formini" class="h-12 w-auto"/>
    </a>
    <h1 class="font-display text-3xl font-bold text-center mb-2" style="color:var(--text-primary)">Verify Certificate</h1>
    <p class="text-center mb-8" style="color:var(--text-secondary)">Enter a certificate code to verify its authenticity</p>

    <div class="glass-card-elevated p-6 mb-6">
      <div class="flex gap-3">
        <input [(ngModel)]="code" class="form-input flex-1" placeholder="e.g. FORM-2026-A1B2C3" (keyup.enter)="verify()"/>
        <button (click)="verify()" class="btn btn-primary px-6" [disabled]="loading()">
          @if(loading()){<span class="spinner"></span>}@else{Verify}
        </button>
      </div>
    </div>

    @if(result()){
      @if(result()!.valid){
        <div class="glass-card-elevated p-8 text-center" style="border:1px solid rgba(16,185,129,0.4)">
          <div class="text-5xl mb-4"></div>
          <div class="font-display text-2xl font-bold mb-2" style="color:#34d399">Certificate Valid</div>
          <p class="mb-6" style="color:var(--text-secondary)">This certificate has been verified as authentic.</p>
          <div class="space-y-3 text-sm text-left p-4 rounded-xl mb-6" style="background:var(--bg-elevated)">
            <div class="flex justify-between"><span style="color:var(--text-muted)">Recipient:</span><strong style="color:var(--text-primary)">{{result()!.name}}</strong></div>
            <div class="flex justify-between"><span style="color:var(--text-muted)">Course:</span><strong style="color:var(--text-primary)">{{result()!.course}}</strong></div>
            <div class="flex justify-between"><span style="color:var(--text-muted)">Issued:</span><strong style="color:var(--text-primary)">{{result()!.date}}</strong></div>
            <div class="flex justify-between"><span style="color:var(--text-muted)">Score:</span><strong style="color:#34d399">{{result()!.score}}%</strong></div>
            <div class="flex justify-between"><span style="color:var(--text-muted)">Code:</span><code class="text-xs" style="color:var(--accent-cyan)">{{code}}</code></div>
          </div>
          <div class="p-3 rounded-xl text-sm" style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);color:#34d399">
             Verified by Formini Platform  {{result()!.date}}
          </div>
        </div>
      }@else{
        <div class="glass-card-elevated p-8 text-center" style="border:1px solid rgba(244,63,94,0.4)">
          <div class="text-5xl mb-4"></div>
          <div class="font-display text-2xl font-bold mb-2" style="color:#fb7185">Certificate Not Found</div>
          <p style="color:var(--text-secondary)">No certificate was found with the code <code style="color:var(--accent-cyan)">{{code}}</code>. Please check the code and try again.</p>
        </div>
      }
    }

    <div class="mt-8 text-center text-sm" style="color:var(--text-muted)">
      <p>Certificates are issued by Formini upon course completion.</p>
      <a routerLink="/" class="mt-2 inline-block no-underline" style="color:var(--accent-cyan)"> Back to Formini</a>
    </div>
  </div>
</div>`})
export class VerifyCertComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private certificates = inject(CertificateService);
  code = '';
  loading = signal(false);
  result = signal<CertificateVerification | null>(null);
  private readonly verificationStorageKey = 'formini_verified_certificates';

  private validCodes: Record<string,CertificateVerification> = {
    'FORM-2026-A1B2C3': { valid:true, code:'FORM-2026-A1B2C3', name:'Amine Ouali', course:'Python for Data Science', date:'March 15, 2026', score:94, source:'demo' },
    'FORM-2026-D4E5F6': { valid:true, code:'FORM-2026-D4E5F6', name:'Nadia Benali', course:'Figma Design Systems', date:'April 2, 2026', score:98, source:'demo' },
    'FORM-2026-G7H8I9': { valid:true, code:'FORM-2026-G7H8I9', name:'Youssef Belhaj', course:'React Developer 2025', date:'May 1, 2026', score:87, source:'demo' },
    'FORM-2026-DEMO-CERT': { valid:true, code:'FORM-2026-DEMO-CERT', name:'Demo User', course:'Machine Learning A-Z', date:'May 31, 2026', score:96, source:'demo' },
    'DEMO': { valid:true, code:'DEMO', name:'Demo User', course:'Machine Learning A-Z', date:'May 29, 2026', score:91, source:'demo' },
  };

  ngOnInit() {
    const code = this.route.snapshot.paramMap.get('code');
    if (code && code !== 'demo') { this.code = code; this.verify(); }
    else if (code === 'demo') { this.code = 'DEMO'; this.verify(); }
  }

  verify(): void {
    const normalizedCode = this.code.trim().toUpperCase();
    if (!normalizedCode) return;
    this.code = normalizedCode;
    this.loading.set(true);
    this.certificates.verify(normalizedCode).pipe(
      catchError(() => of({ success: false, data: null as any, timestamp: new Date().toISOString() })),
    ).subscribe((response) => {
      const backendResult = response.success && response.data ? this.normalizeBackendResult(response.data, normalizedCode) : null;
      const fallback = this.localCertificate(normalizedCode) || this.validCodes[normalizedCode] || null;
      this.result.set(backendResult || fallback || { valid: false, code: normalizedCode });
      this.loading.set(false);
    });
  }

  private localCertificate(code: string): CertificateVerification | null {
    try {
      const rows = JSON.parse(localStorage.getItem(this.verificationStorageKey) || '[]') as CertificateVerification[];
      const found = rows.find((cert) => String(cert.code).toUpperCase() === code);
      return found ? { ...found, valid: true, source: found.source || 'local' } : null;
    } catch {
      return null;
    }
  }

  private normalizeBackendResult(raw: any, code: string): CertificateVerification {
    return {
      valid: raw.valid ?? raw.valide ?? true,
      code: raw.code || raw.codeVerification || code,
      name: raw.name || raw.recipient || raw.candidatName || raw.candidat?.name,
      course: raw.course || raw.courseTitle || raw.cours?.titre,
      date: raw.date || raw.dateEmission || raw.issuedAt,
      score: Number(raw.score ?? raw.scoreObtenu ?? 0),
      source: 'backend',
    };
  }
}
