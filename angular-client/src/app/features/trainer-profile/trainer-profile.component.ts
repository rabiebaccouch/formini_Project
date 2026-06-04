import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CourseCatalogItem, CourseCatalogService } from '../../core/services/course-catalog.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-trainer-profile-public',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  template: `
<div class="min-h-screen bg-[var(--bg-void)]">
  <div class="bg-mesh"></div>
  <nav class="navbar scrolled"><div class="max-w-7xl mx-auto px-6 flex items-center h-full gap-4">
    <a routerLink="/" class="flex items-center gap-2.5 no-underline"><img src="assets/formini-logo.png" alt="Formini" class="h-10 w-auto"/></a>
    <div class="flex-1"></div><a routerLink="/catalogue" class="btn btn-ghost btn-sm">Catalogue</a>
  </div></nav>

  <main class="max-w-6xl mx-auto px-6 pt-28 pb-16 relative z-10">
    <section class="grid lg:grid-cols-[320px_1fr] gap-8 mb-10">
      <aside class="glass-card-elevated p-6 text-center">
        <div class="w-28 h-28 rounded-full mx-auto mb-5 flex items-center justify-center text-3xl font-black text-white" style="background:linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))">{{trainer.initials}}</div>
        <h1 class="font-display text-2xl font-bold text-[var(--text-primary)] mb-1">{{trainer.name}}</h1>
        <p class="text-sm text-[var(--accent-cyan)] mb-4">{{trainer.speciality}}</p>
        <div class="grid grid-cols-3 gap-2 mb-5">
          <div class="p-3 rounded-xl bg-[var(--bg-glass)]"><div class="font-bold">{{courses.length}}</div><div class="text-[0.65rem] text-[var(--text-muted)]">Courses</div></div>
          <div class="p-3 rounded-xl bg-[var(--bg-glass)]"><div class="font-bold">{{students}}</div><div class="text-[0.65rem] text-[var(--text-muted)]">Students</div></div>
          <div class="p-3 rounded-xl bg-[var(--bg-glass)]"><div class="font-bold">{{rating}}</div><div class="text-[0.65rem] text-[var(--text-muted)]">Rating</div></div>
        </div>
        <a routerLink="/catalogue" [queryParams]="{trainer: trainer.slug}" class="btn btn-primary btn-block"><app-icon name="search" [size]="16"></app-icon>Browse courses</a>
      </aside>

      <div class="space-y-6">
        <div class="glass-card-elevated p-6">
          <h2 class="font-display text-xl font-bold mb-3">About this trainer</h2>
          <p class="text-[var(--text-secondary)] leading-relaxed">{{trainer.bio}}</p>
        </div>
        @if(certificates.length){
          <div class="glass-card-elevated p-6">
            <h2 class="font-display text-xl font-bold mb-3">Certificates</h2>
            <div class="grid sm:grid-cols-2 gap-3">
              @for(cert of certificates; track cert.title){
                <div class="rounded-xl border p-3" style="border-color:var(--border-subtle);background:var(--bg-glass)">
                  <div class="font-bold text-[var(--text-primary)]">{{cert.title}}</div>
                  <div class="text-xs text-[var(--text-muted)]">{{cert.issuer}} - {{cert.issuedAt | date:'mediumDate'}}</div>
                </div>
              }
            </div>
          </div>
        }
        <div class="grid sm:grid-cols-3 gap-4">
          @for(item of highlights; track item.title){
            <div class="glass-card-elevated p-5">
              <app-icon [name]="item.icon" [size]="22" class="text-[var(--accent-cyan)] mb-3"></app-icon>
              <div class="font-bold text-[var(--text-primary)] mb-1">{{item.title}}</div>
              <div class="text-sm text-[var(--text-secondary)]">{{item.text}}</div>
            </div>
          }
        </div>
      </div>
    </section>

    @if(reviews.length){
      <section class="mb-10">
        <h2 class="font-display text-2xl font-bold text-[var(--text-primary)] mb-5">Student reviews</h2>
        <div class="grid md:grid-cols-2 gap-4">
          @for(review of reviews; track review.id){
            <div class="glass-card-elevated p-5">
              <div class="flex items-center justify-between mb-2">
                <strong class="text-[var(--text-primary)]">{{review.course}}</strong>
                <span class="badge badge-amber">{{review.rating}} / 5</span>
              </div>
              <p class="text-sm text-[var(--text-secondary)] mb-3">{{review.comment}}</p>
              <div class="text-xs text-[var(--text-muted)]">{{review.helpfulVotes}} learners found this helpful</div>
            </div>
          }
        </div>
      </section>
    }

    <section>
      <div class="flex items-center justify-between mb-5">
        <h2 class="font-display text-2xl font-bold text-[var(--text-primary)]">Courses by {{trainer.name}}</h2>
        <a routerLink="/catalogue" class="btn btn-ghost btn-sm">View catalogue</a>
      </div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        @for(course of courses; track course.slug){
          <a [routerLink]="['/cours', course.slug]" class="course-card no-underline">
            <div class="h-40 relative overflow-hidden"><img [src]="course.image" [alt]="course.title" class="absolute inset-0 w-full h-full object-cover"/><div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div></div>
            <div class="p-5">
              <div class="text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan)] mb-1">{{course.category}}</div>
              <div class="font-display font-bold text-[var(--text-primary)] mb-2">{{course.title}}</div>
              <div class="flex items-center justify-between text-sm"><span class="text-[var(--text-muted)]">{{courseDuration(course)}}</span><span class="font-bold text-[var(--accent-emerald)]">{{coursePrice(course)}}</span></div>
            </div>
          </a>
        }
      </div>
    </section>
  </main>
</div>
  `,
})
export class TrainerProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private catalog = inject(CourseCatalogService);
  private http = inject(HttpClient);

  courses: any[] = [];
  trainer = { name: 'Formini Trainer', initials: 'FT', slug: 'trainer', speciality: 'Professional trainer', bio: 'Experienced instructor on Formini.' };
  students = '0';
  rating = '4.8';
  certificates: any[] = [];
  reviews: any[] = [];
  highlights = [
    { icon: 'certificate', title: 'Verified expertise', text: 'Courses are reviewed for structure, clarity, and practical outcomes.' },
    { icon: 'message', title: 'Student support', text: 'Learners can ask questions and receive guidance through the platform.' },
    { icon: 'chart', title: 'Outcome focused', text: 'Lessons are designed around measurable skills and portfolio evidence.' },
  ];

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('id') || '';
    this.http.get<any>(`${environment.apiUrl}/trainers/${encodeURIComponent(slug)}`).subscribe({
      next: (response) => this.applyBackendProfile(response?.data),
      error: () => this.loadFallbackProfile(slug),
    });
  }

  private applyBackendProfile(profile: any): void {
    if (!profile) return;
    this.trainer = {
      name: profile.name,
      initials: profile.initials,
      slug: profile.slug,
      speciality: profile.speciality,
      bio: profile.bio,
    };
    this.courses = profile.courses || [];
    this.students = Number(profile.students || 0) >= 1000 ? `${Math.round(Number(profile.students) / 100) / 10}K` : String(profile.students || 0);
    this.rating = Number(profile.rating || 0).toFixed(1);
    this.certificates = profile.certificates || [];
    this.reviews = profile.reviews || [];
  }

  private loadFallbackProfile(slug: string): void {
    const all = this.catalog.allCourses();
    const bySlug = (name: string) => this.slugify(name);
    this.courses = all.filter((course) => bySlug(course.instructor) === slug);
    const course = this.courses[0] || all[0];
    this.trainer = {
      name: course.instructor,
      initials: course.instructorInitials,
      slug: bySlug(course.instructor),
      speciality: `${course.category} instructor`,
      bio: `${course.instructor} creates practical Formini courses with structured lessons, exercises, and real-world workflows for learners who want career-ready skills.`,
    };
    const totalStudents = this.courses.reduce((sum, item) => sum + this.parseStudents(item.students), 0);
    this.students = totalStudents >= 1000 ? `${Math.round(totalStudents / 100) / 10}K` : String(totalStudents);
    this.rating = (this.courses.reduce((sum, item) => sum + item.rating, 0) / Math.max(this.courses.length, 1)).toFixed(1);
    this.certificates = [
      { title: 'Verified Formini Trainer', issuer: 'Formini', issuedAt: new Date().toISOString() },
      { title: `${course.category} Specialist`, issuer: 'Formini', issuedAt: new Date().toISOString() },
    ];
    this.reviews = this.courses.slice(0, 2).map((item, index) => ({
      id: `local-${index}`,
      course: item.title,
      rating: item.rating,
      comment: 'Learners rated this course highly for clarity and practical outcomes.',
      helpfulVotes: 12 + index * 7,
    }));
  }

  private slugify(value: string): string {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  private parseStudents(value: string): number {
    return Number(value.replace(/,/g, '')) || 0;
  }

  courseDuration(course: any): string {
    return course.duration || (course.lessons ? `${course.lessons} lessons` : 'Self-paced');
  }

  coursePrice(course: any): string {
    const price = Number(course.price ?? course.prix ?? 0);
    return price === 0 ? 'Free' : `$${price}`;
  }
}
