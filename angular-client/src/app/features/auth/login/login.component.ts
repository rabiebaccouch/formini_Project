import { AfterViewInit, Component, ElementRef, NgZone, ViewChild, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { environment } from '../../../../environments/environment';

@Component({ selector:'app-login', standalone:true, imports:[ReactiveFormsModule,CommonModule,RouterLink],
template:`
<div class="min-h-screen grid lg:grid-cols-2" style="background:var(--bg-void)">
  <div class="hidden lg:flex flex-col justify-center items-center p-16 relative overflow-hidden" style="background:linear-gradient(135deg,#0d1220,#1a0a2e,#0a1628)">
    <div class="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full blur-[80px]" style="background:rgba(0,229,255,0.12)"></div>
    <div class="relative z-10 text-center max-w-md">
      <div class="flex items-center justify-center gap-3 mb-8">
        <img src="assets/formini-logo.png" alt="Formini" class="h-20 w-auto" style="filter:drop-shadow(0 0 20px rgba(59,130,246,0.5))"/>
      </div>
      <h2 class="font-display text-3xl font-bold mb-4" style="color:var(--text-primary)">Welcome back</h2>
      <p class="mb-10 leading-relaxed" style="color:var(--text-secondary)">Your personalized learning journey continues. Pick up right where you left off.</p>
      <div class="grid grid-cols-3 gap-4">
        @for(s of [{v:'24K+',l:'Learners'},{v:'840+',l:'Courses'},{v:'97%',l:'Satisfaction'}];track s.l){
          <div class="p-4 rounded-2xl border" style="background:var(--bg-glass);border-color:var(--border-subtle)">
            <div class="font-display text-2xl font-bold" style="color:var(--text-primary)">{{s.v}}</div>
            <div class="text-xs mt-1" style="color:var(--text-muted)">{{s.l}}</div>
          </div>
        }
      </div>
    </div>
  </div>

  <div class="flex flex-col justify-center items-center px-6 py-12 lg:px-16">
    <div class="w-full max-w-[440px]">
      <a routerLink="/" class="flex items-center gap-3 mb-8 no-underline">
        <img src="assets/formini-logo.png" alt="Formini" class="h-12 w-auto"/>
      </a>
      <h1 class="font-display text-[1.75rem] font-bold mb-2" style="color:var(--text-primary)">Sign in to your account</h1>
      <p class="mb-6" style="color:var(--text-secondary)">New to Formini? <a routerLink="/auth/register" class="font-semibold no-underline" style="color:var(--accent-cyan)">Create a free account</a></p>

      @if(googleConfigured()){
        <div class="auth-google-shell">
          <div #googleButtonHost class="google-native-button" aria-label="Sign in with Google"></div>
        </div>
      } @else {
        <div class="form-hint mt-2">Google sign-in needs a real Google Client ID in the Angular environment and backend .env.</div>
      }
      <div class="auth-divider"><span>or sign in with email</span></div>

      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <div class="form-group mb-0">
          <label class="form-label">Email address</label>
          <input formControlName="email" type="email" class="form-input" placeholder="you@example.com" [class.error]="f['email'].invalid&&f['email'].touched"/>
          @if(f['email'].invalid&&f['email'].touched){<div class="form-error">Valid email required</div>}
        </div>
        <div class="form-group mb-0">
          <div class="flex justify-between mb-2">
            <label class="form-label mb-0">Password</label>
            <a routerLink="/auth/forgot-password" class="text-xs font-semibold no-underline" style="color:var(--accent-cyan)">Forgot password?</a>
          </div>
          <div class="relative">
            <input formControlName="motDePasse" [type]="showPwd()?'text':'password'" class="form-input pr-12" placeholder="Your password"/>
            <button type="button" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--text-muted)" (click)="togglePwd()">{{showPwd()?'':''}}</button>
          </div>
        </div>
        @if(error()){
          <div class="p-3 rounded-xl border text-sm font-semibold" style="background:rgba(244,63,94,0.1);border-color:rgba(244,63,94,0.3);color:var(--accent-rose)"> {{error()}}</div>
        }
        <button type="submit" class="btn btn-primary btn-lg btn-block font-bold" [disabled]="form.invalid||loading()">
          @if(loading()){<span class="spinner"></span> Signing in}@else{Sign in }
        </button>
      </form>

      <div class="mt-4 p-4 rounded-xl border text-xs" style="background:rgba(0,229,255,0.04);border-color:rgba(0,229,255,0.15)">
        <div class="font-bold mb-2" style="color:var(--accent-cyan)"> Quick access</div>
        <div class="flex flex-wrap gap-2">
          <button type="button" (click)="demo('CANDIDAT')" class="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer" style="background:rgba(124,58,237,0.12);color:#a78bfa;border:1px solid rgba(124,58,237,0.25)"> Demo Candidate</button>
          <button type="button" (click)="demo('FORMATEUR')" class="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer" style="background:rgba(0,229,255,0.08);color:var(--accent-cyan);border:1px solid rgba(0,229,255,0.2)"> Demo Trainer</button>
          <a routerLink="/auth/admin" class="px-3 py-1.5 rounded-lg text-xs font-semibold no-underline inline-block" style="background:rgba(244,63,94,0.08);color:#fb7185;border:1px solid rgba(244,63,94,0.2)"> Admin Portal</a>
        </div>
      </div>
    </div>
  </div>
</div>`})
export class LoginComponent implements AfterViewInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private zone = inject(NgZone);
  @ViewChild('googleButtonHost') private googleButtonHost?: ElementRef<HTMLDivElement>;

  form = this.fb.group({ email:['', [Validators.required, Validators.email]], motDePasse:['', [Validators.required, Validators.minLength(6)]] });
  showPwd = signal(false);
  loading = signal(false);
  error = signal('');
  googleConfigured = signal(Boolean(environment.googleClientId && !environment.googleClientId.startsWith('YOUR_')));
  togglePwd() { this.showPwd.set(!this.showPwd()); }
  get f() { return this.form.controls; }

  ngAfterViewInit(): void {
    this.renderGoogleButton();
  }


  demo(role: 'CANDIDAT'|'FORMATEUR') {
    if (role === 'FORMATEUR') {
      this.loading.set(true);
      this.error.set('');
      this.auth.login({ email: 'sami@formini.com', motDePasse: 'Demo@12345' }).subscribe({
        next: () => {
          this.loading.set(false);
          this.toast.success('Trainer mode', 'Logged in as Sami Mansouri.');
          this.router.navigate(['/formateur/dashboard']);
        },
        error: () => {
          this.loading.set(false);
          this.auth.loginDemo(role);
          this.toast.success('Demo mode ', `Logged in as demo ${role.toLowerCase()}`);
          this.router.navigate(['/formateur/dashboard']);
        },
      });
      return;
    }
    this.auth.loginDemo(role);
    this.toast.success('Demo mode ', `Logged in as demo ${role.toLowerCase()}`);
    this.router.navigate([role==='CANDIDAT'?'/candidat/dashboard':'/formateur/dashboard']);
  }

  private renderGoogleButton(): void {
    if (!this.googleConfigured() || !this.googleButtonHost?.nativeElement) {
      return;
    }
    this.loadGoogleIdentity().then(() => {
      const google = (window as any).google;
      google.accounts.id.initialize({
        client_id: environment.googleClientId,
        callback: (response: any) => this.zone.run(() => this.handleGoogleCredential(response?.credential)),
        ux_mode: 'popup',
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      const host = this.googleButtonHost!.nativeElement;
      host.innerHTML = '';
      google.accounts.id.renderButton(host, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        logo_alignment: 'left',
        width: Math.min(400, Math.max(280, Math.floor(host.getBoundingClientRect().width || 400))),
      });
    }).catch(() => {
      this.zone.run(() => {
        this.toast.error('Google unavailable', 'Could not load Google Identity Services.');
      });
    });
  }

  private handleGoogleCredential(idToken: string): void {
    if (!idToken) {
      this.loading.set(false);
      this.toast.error('Google sign-in failed', 'No identity token was returned.');
      return;
    }
    this.auth.loginWithGoogle(idToken).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Welcome back!', 'Signed in with Google.');
        const returnUrl = this.route.snapshot.queryParams['returnUrl'];
        const map: Record<string,string> = { CANDIDAT:'/candidat/dashboard', FORMATEUR:'/formateur/dashboard', ADMIN:'/admin/dashboard' };
        this.router.navigate([returnUrl ?? map[this.auth.userRole] ?? '/']);
      },
      error: (err) => {
        this.loading.set(false);
        const message = err?.status === 0
          ? 'Backend is not reachable or CORS blocked the request. Restart the backend and allow this frontend URL.'
          : err?.error?.message || 'Please try again.';
        this.error.set(message);
        this.toast.error('Google sign-in failed', message);
      },
    });
  }

  private loadGoogleIdentity(): Promise<void> {
    if ((window as any).google?.accounts?.id) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
      const timer = setTimeout(() => reject(new Error('Google Identity script timed out')), 8000);
      const done = () => { clearTimeout(timer); resolve(); };
      const fail = () => { clearTimeout(timer); reject(new Error('Google Identity script failed')); };
      if (existing) {
        if ((window as any).google?.accounts?.id) { done(); return; }
        existing.addEventListener('load', done, { once: true });
        existing.addEventListener('error', fail, { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = done;
      script.onerror = fail;
      document.head.appendChild(script);
    });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true); this.error.set('');
    const { email, motDePasse } = this.form.value;

    this.auth.login({ email: email!, motDePasse: motDePasse! }).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Welcome back! ', 'Good to see you on Formini!');
        const returnUrl = this.route.snapshot.queryParams['returnUrl'];
        const map: Record<string,string> = { CANDIDAT:'/candidat/dashboard', FORMATEUR:'/formateur/dashboard', ADMIN:'/admin/dashboard' };
        this.router.navigate([returnUrl ?? map[this.auth.userRole] ?? '/']);
      },
      error: (err: any) => {
        this.loading.set(false);
        // Try local DB fallback
        const localUser = this.auth.loginLocal(email!, motDePasse!);
        if (localUser) {
          this.toast.success('Welcome back! ', 'Logged in successfully.');
          const map: Record<string,string> = { CANDIDAT:'/candidat/dashboard', FORMATEUR:'/formateur/dashboard', ADMIN:'/admin/dashboard' };
          this.router.navigate([map[localUser.role] ?? '/candidat/dashboard']);
        } else {
          const msg = err?.error?.message || 'Invalid email or password. Check your credentials or register.';
          this.error.set(msg);
        }
      }
    });
  }
}
