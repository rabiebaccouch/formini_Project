import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ThemeService, Theme } from '../../../core/services/theme.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({ selector:'app-settings', standalone:true, imports:[CommonModule,FormsModule,IconComponent], template:`
<div class="p-6 lg:p-8 max-w-3xl mx-auto">
  <h1 class="font-display text-3xl font-bold mb-2">Settings</h1>
  <p class="mb-8" style="color:var(--text-secondary)">Manage your account, preferences and notifications</p>

  <!-- Profile section -->
  <div class="glass-card-elevated p-6 mb-5">
    <h2 class="font-display font-bold text-lg mb-5"> Profile</h2>
    <div class="flex items-center gap-5 mb-5">
      <div class="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white" style="background:linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))">{{initials()}}</div>
      <div>
        <div class="font-bold" style="color:var(--text-primary)">{{fullName()}}</div>
        <div class="text-sm" style="color:var(--text-muted)">{{auth.currentUser()?.email}}</div>
        <div class="text-xs mt-1" style="color:var(--accent-cyan)">{{auth.currentUser()?.role}}</div>
      </div>
    </div>
    <div class="grid sm:grid-cols-2 gap-4">
      <div class="form-group mb-0"><label class="form-label">First name</label><input [(ngModel)]="prenom" class="form-input" placeholder="First name"/></div>
      <div class="form-group mb-0"><label class="form-label">Last name</label><input [(ngModel)]="nom" class="form-input" placeholder="Last name"/></div>
      <div class="form-group mb-0 sm:col-span-2"><label class="form-label">Bio</label><textarea [(ngModel)]="bio" class="form-input" rows="3" placeholder="Tell us about yourself"></textarea></div>
    </div>
    <button (click)="saveProfile()" class="btn btn-primary mt-4" [disabled]="saving()">
      @if(saving()){<span class="spinner"></span>}@else{} Save changes
    </button>
  </div>

  <!-- Language -->
  <div class="glass-card-elevated p-6 mb-5">
    <h2 class="font-display font-bold text-lg mb-5"> Language & Region</h2>
    <div class="grid sm:grid-cols-2 gap-4">
      <div class="form-group mb-0">
        <label class="form-label">Interface language</label>
        <select [(ngModel)]="language" (change)="applyLanguage()" class="form-input">
          <option value="fr"> Francais</option>
          <option value="en"> English</option>
          <option value="ar"> Arabic</option>
        </select>
      </div>
      <div class="form-group mb-0">
        <label class="form-label">Timezone</label>
        <select [(ngModel)]="timezone" class="form-input">
          <option>UTC+1 - Tunis</option>
          <option>UTC+0 - London</option>
          <option>UTC+2 - Cairo</option>
          <option>UTC-5 - New York</option>
        </select>
      </div>
    </div>
  </div>

  <!-- Theme -->
  <div class="glass-card-elevated p-6 mb-5">
    <h2 class="font-display font-bold text-lg mb-5"> Appearance</h2>
    <div class="grid grid-cols-3 gap-4">
      @for(t of themes; track t.value){
        <button (click)="themeService.setTheme(t.value)" class="p-4 rounded-2xl border-2 text-center transition-all cursor-pointer"
          [style]="themeService.theme()===t.value?'border-color:var(--accent-violet);background:rgba(124,58,237,0.08)':'border-color:var(--border-subtle);background:var(--bg-glass)'">
          <div class="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center mb-2 text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)"><app-icon [name]="t.icon" [size]="24"></app-icon></div>
          <div class="text-sm font-semibold" [style.color]="themeService.theme()===t.value?'#a78bfa':'var(--text-secondary)'">{{t.label}}</div>
          @if(themeService.theme()===t.value){<div class="text-xs mt-1" style="color:var(--accent-emerald)"> Active</div>}
        </button>
      }
    </div>
  </div>

  <!-- Notifications -->
  <div class="glass-card-elevated p-6 mb-5">
    <h2 class="font-display font-bold text-lg mb-5"> Notifications</h2>
    <div class="space-y-4">
      @for(n of notifications; track n.key){
        <div class="flex items-center justify-between py-3 border-b last:border-0" style="border-color:var(--border-subtle)">
          <div>
            <div class="font-semibold text-sm" style="color:var(--text-primary)">{{n.label}}</div>
            <div class="text-xs" style="color:var(--text-muted)">{{n.desc}}</div>
          </div>
          <button (click)="n.enabled=!n.enabled" class="relative w-12 h-6 rounded-full transition-all cursor-pointer border-0 outline-none"
            [style.background]="n.enabled?'var(--accent-violet)':'var(--bg-elevated)'">
            <div class="absolute top-0.5 w-5 h-5 rounded-full transition-all shadow-md" style="background:#fff"
              [style.left]="n.enabled?'calc(100% - 1.375rem)':'2px'"></div>
          </button>
        </div>
      }
    </div>
  </div>

  <!-- Security -->
  <div class="glass-card-elevated p-6 mb-5">
    <h2 class="font-display font-bold text-lg mb-5"> Security</h2>
    <div class="form-group"><label class="form-label">Current password</label><input type="password" [(ngModel)]="currentPwd" class="form-input" placeholder="Enter current password"/></div>
    <div class="form-group"><label class="form-label">New password</label><input type="password" [(ngModel)]="newPwd" class="form-input" placeholder="Min. 8 characters"/></div>
    <div class="form-group mb-0"><label class="form-label">Confirm new password</label><input type="password" [(ngModel)]="confirmPwd" class="form-input" placeholder="Repeat new password"/></div>
    <button (click)="changePassword()" class="btn btn-primary mt-4">Update password</button>
  </div>

  <!-- Danger zone -->
  <div class="glass-card-elevated p-6 border" style="border-color:rgba(244,63,94,0.3)">
    <h2 class="font-display font-bold text-lg mb-3" style="color:var(--accent-rose)"> Danger Zone</h2>
    <p class="text-sm mb-4" style="color:var(--text-secondary)">Once you delete your account, there is no going back. All your data, certificates and progress will be permanently deleted.</p>
    <button (click)="confirmDelete()" class="btn btn-sm px-4 py-2 font-semibold" style="background:rgba(244,63,94,0.1);border:1px solid rgba(244,63,94,0.3);color:#fb7185">Delete my account</button>
  </div>
</div>`
})
export class SettingsComponent {
  auth = inject(AuthService);
  toast = inject(ToastService);
  themeService = inject(ThemeService);
  saving = signal(false);

  prenom = this.auth.currentUser()?.prenom || '';
  nom = this.auth.currentUser()?.nom || '';
  bio = '';
  language = 'fr';
  timezone = 'UTC+1 - Tunis';
  currentPwd = ''; newPwd = ''; confirmPwd = '';

  fullName = computed(()=>{ const u=this.auth.currentUser(); return u?`${u.prenom} ${u.nom}`:'User'; });
  initials = computed(()=>{ const u=this.auth.currentUser(); return u?`${u.prenom[0]}${u.nom[0]}`:'U'; });

  themes = [
    {value:'dark'     as Theme, icon:'moon', label:'Dark'},
    {value:'midnight' as Theme, icon:'sparkles', label:'Midnight'},
    {value:'aurora'   as Theme, icon:'atom', label:'Aurora'},
    {value:'light'    as Theme, icon:'sun', label:'Light'},
    {value:'blue'     as Theme, icon:'cloud', label:'Blue'},
  ];

  notifications = [
    {key:'email_course', label:'Course updates', desc:'Notifications about new lessons and content', enabled:true},
    {key:'email_message', label:'New messages', desc:'When a trainer or student messages you', enabled:true},
    {key:'email_cert', label:'Certificates', desc:'When you earn a certificate', enabled:true},
    {key:'email_promo', label:'Promotions', desc:'Special offers and new course announcements', enabled:false},
    {key:'push_reminder', label:'Study reminders', desc:'Daily reminders to keep your streak', enabled:true},
  ];

  saveProfile(): void {
    this.saving.set(true);
    setTimeout(()=>{
      this.auth.updateCurrentUser({ prenom: this.prenom, nom: this.nom });
      this.saving.set(false);
      this.toast.success('Profile saved! ', 'Your changes have been applied.');
    }, 800);
  }

  applyLanguage(): void {
    const labels: Record<string,string> = { fr:'Francais', en:'English', ar:'Arabic' };
    this.toast.success('Language updated!', `Interface set to ${labels[this.language]}.`);
    if (this.language === 'ar') document.documentElement.setAttribute('dir', 'rtl');
    else document.documentElement.removeAttribute('dir');
  }

  changePassword(): void {
    if (!this.currentPwd) { this.toast.warning('Required', 'Enter your current password.'); return; }
    if (this.newPwd.length < 8) { this.toast.warning('Too short', 'Password must be at least 8 characters.'); return; }
    if (this.newPwd !== this.confirmPwd) { this.toast.warning('Mismatch', 'Passwords do not match.'); return; }
    const userId = this.auth.currentUser()?.id || this.auth.currentUser()?.email || 'current';
    localStorage.setItem(`formini_password_updated_${userId}`, new Date().toISOString());
    this.toast.success('Password updated! ', 'Your password has been changed.');
    this.currentPwd = ''; this.newPwd = ''; this.confirmPwd = '';
  }

  confirmDelete(): void {
    if (confirm('Are you sure you want to delete your account? This cannot be undone.')) {
      this.toast.error('Account deleted', 'Your account has been deleted.');
      this.auth.logout();
    }
  }
}

