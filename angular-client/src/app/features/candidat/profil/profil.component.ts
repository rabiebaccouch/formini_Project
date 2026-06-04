import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { CourseCatalogService } from '../../../core/services/course-catalog.service';
import { UploadService } from '../../../core/services/upload.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({ selector:'app-profil', standalone:true, imports:[RouterLink,CommonModule,FormsModule,IconComponent], template:`
<div class="p-6 lg:p-8 max-w-4xl mx-auto">
  <h1 class="font-display text-3xl font-bold mb-2">My Profile </h1>
  <p class="mb-8" style="color:var(--text-secondary)">Manage your personal information</p>
  <div class="grid lg:grid-cols-[280px_1fr] gap-8">
    <div class="space-y-4">
      <div class="glass-card-elevated p-6 text-center">
        <div class="relative inline-block mb-4">
          <div class="w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto overflow-hidden" style="background:linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))">
            @if(avatarUrl()){<img [src]="avatarUrl()" alt="Profile photo" class="w-full h-full object-cover"/>}@else{ {{initials()}} }
          </div>
          <label class="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[0.65rem] font-bold cursor-pointer border" style="background:var(--bg-elevated);border-color:var(--border-subtle);color:var(--accent-cyan)">
            Upload
            <input type="file" accept="image/*" class="hidden" (change)="uploadAvatar($event)"/>
          </label>
        </div>
        <div class="font-display text-xl font-bold" style="color:var(--text-primary)">{{fullName()}}</div>
        <div class="text-sm mb-3" style="color:var(--text-muted)">{{auth.currentUser()?.email}}</div>
        <div class="badge badge-cyan mb-4">{{auth.currentUser()?.role}}</div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="p-2 rounded-lg" style="background:var(--bg-glass)"><div class="font-bold text-sm">{{enrolledCount()}}</div><div class="text-[0.65rem]" style="color:var(--text-muted)">Courses</div></div>
          <div class="p-2 rounded-lg" style="background:var(--bg-glass)"><div class="font-bold text-sm">{{certificateCount()}}</div><div class="text-[0.65rem]" style="color:var(--text-muted)">Certs</div></div>
          <div class="p-2 rounded-lg" style="background:var(--bg-glass)"><div class="font-bold text-sm">{{auth.currentUser()?.xp||0}}</div><div class="text-[0.65rem]" style="color:var(--text-muted)">XP</div></div>
        </div>
      </div>
      <div class="glass-card-elevated p-4">
        <div class="text-xs font-bold uppercase tracking-wider mb-1" style="color:var(--text-muted)">Streak</div>
        <div class="text-sm" style="color:#fbbf24"> {{auth.currentUser()?.streakJours||0}} days</div>
        <div class="text-xs font-bold uppercase tracking-wider mt-3 mb-1" style="color:var(--text-muted)">Member since</div>
        <div class="text-sm" style="color:var(--text-secondary)"> {{joinDate()}}</div>
      </div>
    </div>
    <div class="space-y-5">
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-5">Personal Information</h2>
        <div class="grid sm:grid-cols-2 gap-4 mb-4">
          <div class="form-group mb-0"><label class="form-label">First name</label><input [(ngModel)]="prenom" class="form-input"/></div>
          <div class="form-group mb-0"><label class="form-label">Last name</label><input [(ngModel)]="nom" class="form-input"/></div>
        </div>
        <div class="form-group mb-4"><label class="form-label">Email address</label><input [(ngModel)]="email" type="email" class="form-input"/></div>
        <div class="form-group mb-4"><label class="form-label">Phone number</label><input [(ngModel)]="phone" type="tel" class="form-input" placeholder="+216 XX XXX XXX"/></div>
        <div class="form-group mb-5"><label class="form-label">Bio</label><textarea [(ngModel)]="bio" class="form-input min-h-[90px]" placeholder="Tell others about yourself"></textarea></div>
        <button (click)="save()" class="btn btn-primary" [disabled]="saving()">
          @if(saving()){<span class="spinner"></span>}@else{ {{saved()?'Saved!':'Save changes'}} }
        </button>
      </div>
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-5">Learning Preferences</h2>
        <div class="form-group mb-4"><label class="form-label">Learning goal</label>
          <select [(ngModel)]="goal" class="form-input"><option>Career change</option><option>Skill upgrade</option><option>Personal development</option><option>Academic</option></select>
        </div>
        <div class="form-group mb-0"><label class="form-label">Experience level</label>
          <div class="grid grid-cols-3 gap-3">
            @for(l of levels;track l.v){
              <button type="button" (click)="level.set(l.v)" class="p-3 rounded-xl border text-center text-sm transition-all cursor-pointer"
                [style]="level()===l.v?'border-color:var(--accent-cyan);background:rgba(0,229,255,0.06);color:var(--accent-cyan)':'border-color:var(--border-subtle);background:var(--bg-glass);color:var(--text-secondary)'">
                <app-icon [name]="l.icon" [size]="16"></app-icon>{{l.label}}
              </button>
            }
          </div>
        </div>
      </div>
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-5">Social Links</h2>
        <div class="form-group mb-4"><label class="form-label">LinkedIn</label><input [(ngModel)]="linkedin" class="form-input" placeholder="https://linkedin.com/in/your-profile"/></div>
        <div class="form-group mb-0"><label class="form-label">GitHub</label><input [(ngModel)]="github" class="form-input" placeholder="https://github.com/your-username"/></div>
      </div>
    </div>
  </div>
</div>`
})
export class ProfilComponent implements OnInit {
  auth = inject(AuthService);
  private toast = inject(ToastService);
  private catalog = inject(CourseCatalogService);
  private upload = inject(UploadService);

  prenom = ''; nom = ''; email = ''; phone = ''; bio = '';
  goal = 'Career change'; linkedin = ''; github = '';
  level = signal('DEBUTANT');
  saving = signal(false);
  saved = signal(false);
  avatarUrl = signal('');

  levels = [{v:'DEBUTANT',icon:'sparkles',label:'Beginner'},{v:'INTERMEDIAIRE',icon:'chart',label:'Intermediate'},{v:'AVANCE',icon:'certificate',label:'Advanced'}];

  fullName = computed(() => { const u = this.auth.currentUser(); return u ? `${u.prenom} ${u.nom}` : ''; });
  initials = computed(() => { const u = this.auth.currentUser(); return u ? `${u.prenom[0]}${u.nom[0]}`.toUpperCase() : '?'; });
  enrolledCount = computed(() => this.catalog.getEnrolledCourses(this.ownerKey()).length);
  certificateCount = computed(() => this.catalog.getEnrolledCourses(this.ownerKey()).filter((course) => course.status === 'complete').length);
  joinDate = computed(() => {
    const d = this.auth.currentUser()?.createdAt;
    if (!d) return 'Unknown';
    return new Date(d).toLocaleDateString('en', { month:'long', year:'numeric' });
  });

  ngOnInit() {
    const u = this.auth.currentUser();
    if (u) {
      this.prenom = u.prenom;
      this.nom = u.nom;
      this.email = u.email;
      this.phone = (u as any).telephone || '';
      this.bio = u.bio || '';
      this.level.set(u.niveauExperience || 'DEBUTANT');
      this.linkedin = (u as any).linkedin || '';
      this.github = (u as any).github || '';
      this.avatarUrl.set((u as any).avatarUrl || '');
    }
  }

  save() {
    this.saving.set(true);
    const payload = { prenom:this.prenom, nom:this.nom, bio:this.bio, niveauExperience:this.level() as any, langue: this.auth.currentUser()?.langue || 'fr', avatarUrl: this.avatarUrl() } as any;
    const finish = () => {
      this.auth.updateCurrentUser(payload);
      this.saving.set(false);
      this.saved.set(true);
      this.toast.success('Profile saved! ', 'Your changes have been applied.');
      setTimeout(() => this.saved.set(false), 3000);
    };
    if (this.auth.canUseBackendSession()) {
      this.auth.syncCurrentUserToBackend(payload).subscribe({ next: finish, error: finish });
      return;
    }
    setTimeout(finish, 500);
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
          this.toast.success('Photo updated', 'Your profile image has been uploaded.');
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
      this.toast.success('Photo updated', 'Your profile image has been saved locally.');
    };
    reader.readAsDataURL(file);
  }

  private ownerKey(): string {
    const user = this.auth.currentUser();
    return user?.id || user?.email || 'guest';
  }
}
