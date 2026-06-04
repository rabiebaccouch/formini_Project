import { Component, signal, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/index';

@Component({ selector:'app-forgot-password', standalone:true, imports:[ReactiveFormsModule,CommonModule,RouterLink], template:`
<div class="min-h-screen flex items-center justify-center px-6 bg-[var(--bg-void)]">
  <div class="bg-mesh"></div>
  <div class="w-full max-w-[420px] relative z-10 animate-fade-up">
    <a routerLink="/" class="flex items-center gap-2.5 mb-8 font-display font-bold text-lg text-[var(--text-primary)] no-underline">
      <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-violet)] to-[var(--accent-cyan)] flex items-center justify-center"></div>Formini
    </a>
    @if(!sent()){
      <div class="glass-card-elevated p-8">
        <div class="text-4xl mb-5"></div>
        <h1 class="font-display text-2xl font-bold mb-2">Forgot your password?</h1>
        <p class="text-[var(--text-secondary)] text-sm mb-6">Enter your email and we'll send you a reset link.</p>
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
          <div class="form-group mb-0">
            <label class="form-label">Email address</label>
            <input formControlName="email" type="email" class="form-input" placeholder="you@example.com" [class.error]="f['email'].invalid && f['email'].touched"/>
            @if(f['email'].invalid && f['email'].touched){<div class="form-error">Enter a valid email</div>}
          </div>
          <button type="submit" class="btn btn-primary btn-lg btn-block" [disabled]="form.invalid || loading()">
            @if(loading()){<span class="spinner"></span> Sending}@else{Send reset link }
          </button>
        </form>
        <p class="text-center text-sm text-[var(--text-secondary)] mt-4">Remember it? <a routerLink="/auth/login" class="text-[var(--accent-cyan)] no-underline">Sign in</a></p>
      </div>
    } @else {
      <div class="glass-card-elevated p-8 text-center">
        <div class="text-5xl mb-4"></div>
        <h2 class="font-display text-xl font-bold mb-3">Check your email</h2>
        <p class="text-[var(--text-secondary)] text-sm mb-6">We sent a reset link to <strong class="text-[var(--text-primary)]">{{form.value.email}}</strong></p>
        <div class="p-3 rounded-xl bg-[rgba(16,185,129,0.08)] border border-[rgba(16,185,129,0.2)] text-sm text-[#34d399] mb-6"> Check your inbox (and spam folder).</div>
        <a routerLink="/auth/login" class="btn btn-primary btn-block"> Back to sign in</a>
        <button type="button" (click)="sent.set(false)" class="btn btn-ghost btn-block mt-3 text-sm">Didn't receive it? Try again</button>
      </div>
    }
  </div>
</div>`})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  form: FormGroup = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
  loading = signal(false); sent = signal(false);
  get f(){ return this.form.controls; }
  onSubmit(){
    if(this.form.invalid){ this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    setTimeout(()=>{ this.loading.set(false); this.sent.set(true); }, 1200);
  }
}
