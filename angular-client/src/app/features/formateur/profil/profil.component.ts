import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { UploadService } from '../../../core/services/upload.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-formateur-profil',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IconComponent],
  template: `
<div class="p-6 lg:p-8 max-w-5xl mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div>
      <h1 class="font-display text-3xl font-bold mb-1">Trainer Profile</h1>
      <p class="text-[var(--text-secondary)]">Manage your public trainer identity, expertise, and teaching links.</p>
    </div>
    <a routerLink="/formateur/dashboard" class="btn btn-ghost btn-sm"><app-icon name="dashboard" [size]="16"></app-icon>Dashboard</a>
  </div>

  <div class="grid lg:grid-cols-[320px_1fr] gap-8">
    <aside class="space-y-4">
      <div class="glass-card-elevated p-6 text-center">
        <div class="relative inline-block mb-5">
          <div class="w-28 h-28 rounded-full overflow-hidden mx-auto flex items-center justify-center text-3xl font-black text-white" style="background:linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))">
            @if(avatarUrl()){<img [src]="avatarUrl()" alt="Trainer photo" class="w-full h-full object-cover"/>}@else{ {{initials()}} }
          </div>
          <label class="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[0.65rem] font-bold cursor-pointer border" style="background:var(--bg-elevated);border-color:var(--border-subtle);color:var(--accent-cyan)">
            Upload
            <input type="file" accept="image/*" class="hidden" (change)="uploadAvatar($event)"/>
          </label>
        </div>
        <div class="font-display text-xl font-bold text-[var(--text-primary)]">{{fullName()}}</div>
        <div class="text-sm text-[var(--text-muted)] mb-3">{{email}}</div>
        <span class="badge badge-violet">Trainer</span>
        <div class="grid grid-cols-3 gap-2 mt-5">
          <div class="p-3 rounded-xl" style="background:var(--bg-glass)"><div class="font-bold">6</div><div class="text-[0.65rem] text-[var(--text-muted)]">Courses</div></div>
          <div class="p-3 rounded-xl" style="background:var(--bg-glass)"><div class="font-bold">2.8K</div><div class="text-[0.65rem] text-[var(--text-muted)]">Students</div></div>
          <div class="p-3 rounded-xl" style="background:var(--bg-glass)"><div class="font-bold">4.9</div><div class="text-[0.65rem] text-[var(--text-muted)]">Rating</div></div>
        </div>
      </div>
      <div class="glass-card-elevated p-5">
        <div class="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">Profile strength</div>
        <div class="h-2 rounded-full overflow-hidden bg-[var(--bg-elevated)]"><div class="h-full w-[86%] rounded-full bg-gradient-to-r from-[var(--accent-violet)] to-[var(--accent-cyan)]"></div></div>
        <p class="text-xs text-[var(--text-secondary)] mt-3">Add intro video and social links to improve student trust.</p>
      </div>
    </aside>

    <section class="space-y-5">
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-5">Public information</h2>
        <div class="grid sm:grid-cols-2 gap-4 mb-4">
          <div class="form-group mb-0"><label class="form-label">First name</label><input [(ngModel)]="prenom" class="form-input"/></div>
          <div class="form-group mb-0"><label class="form-label">Last name</label><input [(ngModel)]="nom" class="form-input"/></div>
        </div>
        <div class="grid sm:grid-cols-2 gap-4 mb-4">
          <div class="form-group mb-0"><label class="form-label">Speciality</label><input [(ngModel)]="specialite" class="form-input" placeholder="Full Stack, ML, UX..."/></div>
          <div class="form-group mb-0"><label class="form-label">Experience level</label><select [(ngModel)]="level" class="form-input"><option value="INTERMEDIAIRE">Intermediate</option><option value="AVANCE">Advanced</option><option value="EXPERT">Expert</option></select></div>
        </div>
        <div class="form-group mb-4"><label class="form-label">Bio</label><textarea [(ngModel)]="bio" class="form-input min-h-[120px]" placeholder="Tell students what you teach and why they should learn with you."></textarea></div>
        <button (click)="save()" class="btn btn-primary" [disabled]="saving()">@if(saving()){<span class="spinner"></span>}@else{<app-icon name="check" [size]="16"></app-icon>Save profile}</button>
      </div>

      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-5">Professional links</h2>
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="form-group mb-0"><label class="form-label">LinkedIn</label><input [(ngModel)]="linkedin" class="form-input" placeholder="https://linkedin.com/in/..."/></div>
          <div class="form-group mb-0"><label class="form-label">Portfolio</label><input [(ngModel)]="portfolio" class="form-input" placeholder="https://your-site.com"/></div>
          <div class="form-group mb-0 sm:col-span-2"><label class="form-label">Intro video</label><input [(ngModel)]="introVideo" class="form-input" placeholder="YouTube or hosted video URL"/></div>
        </div>
      </div>
    </section>
  </div>
</div>
  `,
})
export class FormateurProfilComponent implements OnInit {
  auth = inject(AuthService);
  private toast = inject(ToastService);
  private upload = inject(UploadService);

  prenom = ''; nom = ''; email = ''; specialite = ''; bio = ''; level = 'AVANCE';
  linkedin = ''; portfolio = ''; introVideo = '';
  avatarUrl = signal('');
  saving = signal(false);

  fullName = computed(() => `${this.prenom || ''} ${this.nom || ''}`.trim() || 'Trainer');
  initials = computed(() => `${(this.prenom || 'T')[0]}${(this.nom || '')[0] || ''}`.toUpperCase());

  ngOnInit(): void {
    const user = this.auth.currentUser() as any;
    if (!user) return;
    this.prenom = user.prenom || '';
    this.nom = user.nom || '';
    this.email = user.email || '';
    this.specialite = user.specialite || 'Professional trainer';
    this.bio = user.bio || '';
    this.level = user.niveauExperience || 'AVANCE';
    this.linkedin = user.linkedin || '';
    this.portfolio = user.portfolio || '';
    this.introVideo = user.introVideo || '';
    this.avatarUrl.set(user.avatarUrl || '');
  }

  uploadAvatar(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { this.toast.error('Invalid file', 'Please upload an image file.'); return; }
    if (this.upload.canUseBackendUpload()) {
      this.upload.uploadImage(file).subscribe({
        next: (image) => {
          this.avatarUrl.set(image.url);
          this.auth.updateCurrentUser({ avatarUrl: image.url } as any);
          if (this.auth.canUseBackendSession()) this.auth.syncCurrentUserToBackend({ avatarUrl: image.url } as any).subscribe({ error: () => {} });
          this.toast.success('Photo updated', 'Your trainer image has been uploaded.');
        },
        error: () => this.saveAvatarLocally(file),
      });
      return;
    }
    this.saveAvatarLocally(file);
  }

  private saveAvatarLocally(file: File): void {
    const reader = new FileReader();
    reader.onload = () => {
      this.avatarUrl.set(String(reader.result));
      this.auth.updateCurrentUser({ avatarUrl: this.avatarUrl() } as any);
      this.toast.success('Photo updated', 'Your trainer image has been saved locally.');
    };
    reader.readAsDataURL(file);
  }

  save(): void {
    this.saving.set(true);
    const payload = {
        prenom: this.prenom,
        nom: this.nom,
        bio: this.bio,
        niveauExperience: this.level as any,
        avatarUrl: this.avatarUrl(),
        specialite: this.specialite,
        linkedin: this.linkedin,
        portfolio: this.portfolio,
        introVideo: this.introVideo,
      } as any;
    const finish = () => {
      this.auth.updateCurrentUser(payload);
      this.saving.set(false);
      this.toast.success('Profile saved', 'Your trainer profile has been updated.');
    };
    if (this.auth.canUseBackendSession()) {
      this.auth.syncCurrentUserToBackend(payload).subscribe({ next: finish, error: finish });
      return;
    }
    setTimeout(finish, 500);
  }
}
