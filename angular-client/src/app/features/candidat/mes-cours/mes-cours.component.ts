import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { CourseCatalogService, EnrolledCourseView } from '../../../core/services/course-catalog.service';
import { CertificateDocumentService } from '../../../core/services/certificate-document.service';

@Component({ selector:'app-mes-cours', standalone:true, imports:[RouterLink,CommonModule], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">My Courses</h1><p style="color:var(--text-secondary)">Track your learning progress</p></div>
    <a routerLink="/catalogue" class="btn btn-cyan">Enroll new course</a>
  </div>

  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    @for(s of stats();track s.l){
      <div class="stat-card" [style]="'--stat-line:'+s.g">
        <div class="flex justify-between"><div><div class="stat-value">{{s.v}}</div><div class="stat-label">{{s.l}}</div></div><span class="text-2xl">{{s.i}}</span></div>
      </div>
    }
  </div>

  <div class="flex flex-wrap gap-2 mb-6">
    @for(f of filters;track f){
      <button (click)="activeFilter.set(f)" class="tag" [class.active]="activeFilter()===f">{{f}}</button>
    }
  </div>

  @if(filteredCourses().length){
    <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
      @for(c of filteredCourses();track c.slug){
        <div class="rounded-[20px] overflow-hidden border transition-all cursor-pointer hover:-translate-y-1" style="border-color:var(--border-subtle);background:var(--bg-glass)">
          <div class="h-40 relative overflow-hidden">
            <img [src]="c.image" [alt]="c.title" class="absolute inset-0 w-full h-full object-cover"/>
            <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"></div>
            <span class="absolute top-3 right-3 badge" [class]="c.status==='complete'?'badge-emerald':c.status==='active'?'badge-cyan':'badge-gray'">{{c.status==='complete'?'Done':c.status==='active'?'In progress':'Abandoned'}}</span>
          </div>
          <div class="p-5">
            <div class="text-xs font-bold uppercase tracking-wider mb-1.5" style="color:var(--accent-cyan)">{{c.category}}</div>
            <div class="font-display font-bold leading-snug mb-2" style="color:var(--text-primary)">{{c.title}}</div>
            <div class="text-xs mb-3" style="color:var(--text-muted)">Lesson {{c.lesson}} of {{c.lessons}} / {{c.last}}</div>
            <div class="flex items-center gap-2 mb-4">
              <div class="flex-1 h-1.5 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
                <div class="h-full rounded-full" [style.width]="c.progress+'%'" [style.background]="c.gradient"></div>
              </div>
              <span class="text-xs" style="color:var(--text-muted)">{{c.progress}}%</span>
            </div>
            <div class="flex items-center justify-between gap-3">
              <span class="text-xs" style="color:var(--text-muted)">Rating {{c.rating}} / {{c.instructor}}</span>
              @if(c.status==='complete'){
                <div class="flex gap-2">
                  <button (click)="downloadCert(c)" class="btn btn-ghost btn-sm text-xs">Certificate</button>
                  <button (click)="shareCert(c)" class="btn btn-ghost btn-sm text-xs">Share</button>
                </div>
              } @else {
                <button (click)="resumeCourse(c)" class="btn btn-primary btn-sm">Resume</button>
              }
            </div>
          </div>
        </div>
      }
    </div>
  } @else {
    <div class="text-center py-20 glass-card-elevated">
      <div class="font-display text-xl font-bold mb-2">No courses yet</div>
      <p class="mb-6" style="color:var(--text-secondary)">Choose a course from the catalogue to start learning.</p>
      <a routerLink="/catalogue" class="btn btn-primary">Browse catalogue</a>
    </div>
  }

  <div class="text-center py-16 border-t mt-12" style="border-color:var(--border-subtle)">
    <div class="font-display text-xl font-bold mb-2">Ready for more?</div>
    <p class="mb-6" style="color:var(--text-secondary)">Discover expert courses waiting for you</p>
    <a routerLink="/catalogue" class="btn btn-cyan btn-lg">Browse catalogue</a>
  </div>
</div>`
})
export class MesCoursComponent {
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private catalog = inject(CourseCatalogService);
  private certificateDocument = inject(CertificateDocumentService);
  private readonly verificationStorageKey = 'formini_verified_certificates';

  activeFilter = signal('All');
  filters = ['All','In progress','Completed','Abandoned'];
  courses = computed(() => this.catalog.getEnrolledCourses(this.ownerKey()));
  stats = computed(() => {
    const courses = this.courses();
    const completed = courses.filter((course) => course.status === 'complete').length;
    const active = courses.filter((course) => course.status === 'active').length;
    const avg = courses.length ? Math.round(courses.reduce((sum, course) => sum + course.progress, 0) / courses.length) : 0;
    return [
      {v:String(courses.length),l:'Enrolled',i:'',g:'linear-gradient(90deg,#7c3aed,#00e5ff)'},
      {v:String(completed),l:'Completed',i:'',g:'linear-gradient(90deg,#10b981,#059669)'},
      {v:String(active),l:'In progress',i:'',g:'linear-gradient(90deg,#f59e0b,#d97706)'},
      {v:`${avg}%`,l:'Avg progress',i:'',g:'linear-gradient(90deg,#f43f5e,#be123c)'}
    ];
  });

  filteredCourses(): EnrolledCourseView[] {
    const f = this.activeFilter();
    const map: Record<string, string> = {'In progress':'active','Completed':'complete','Abandoned':'abandoned'};
    return f === 'All' ? this.courses() : this.courses().filter((course) => course.status === map[f]);
  }

  resumeCourse(course: EnrolledCourseView): void {
    this.router.navigate(['/candidat/lecon', course.slug]);
  }

  downloadCert(course: EnrolledCourseView): void {
    const cert = this.certificateForCourse(course);
    this.persistVerifiableCertificate(cert);
    this.certificateDocument.downloadPdf({
      recipientName: this.fullName(),
      course: course.title,
      instructor: course.instructor,
      date: cert.date,
      duration: course.duration,
      score: cert.score,
      code: cert.code,
      verifyUrl: this.verificationUrl(cert.code),
    });
    this.toast.success('Downloaded', 'Certificate PDF generated.');
  }

  shareCert(course: EnrolledCourseView): void {
    const cert = this.certificateForCourse(course);
    this.persistVerifiableCertificate(cert);
    const url = this.verificationUrl(cert.code);
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    this.toast.success('Link copied', 'Certificate verification link copied.');
  }

  private ownerKey(): string {
    const user = this.auth.currentUser();
    return user?.id || user?.email || 'guest';
  }

  private fullName(): string {
    const user = this.auth.currentUser();
    return user ? `${user.prenom} ${user.nom}`.trim() : 'Student';
  }

  private certificateForCourse(course: EnrolledCourseView): { code: string; date: string; score: number; course: string } {
    return {
      code: this.certificateDocument.codeForCourse(course.title),
      date: new Date().toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }),
      score: Math.max(70, Math.min(100, Math.round(90 + (course.rating % 1) * 10))),
      course: course.title,
    };
  }

  private verificationUrl(code: string): string {
    return `${window.location.origin}/verify-certificate/${encodeURIComponent(code)}`;
  }

  private persistVerifiableCertificate(cert: { code: string; date: string; score: number; course: string }): void {
    const item = {
      valid: true,
      code: cert.code,
      name: this.fullName(),
      course: cert.course,
      date: cert.date,
      score: cert.score,
      source: 'local',
    };
    try {
      const existing = JSON.parse(localStorage.getItem(this.verificationStorageKey) || '[]') as any[];
      const byCode = new Map<string, any>();
      [...existing, item].forEach((entry) => byCode.set(String(entry.code).toUpperCase(), entry));
      localStorage.setItem(this.verificationStorageKey, JSON.stringify([...byCode.values()]));
    } catch {
      localStorage.setItem(this.verificationStorageKey, JSON.stringify([item]));
    }
  }
}
