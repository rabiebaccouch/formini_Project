import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';
import { PdfService } from '../../core/services/pdf.service';
import { CourseCatalogItem, CourseCatalogService, CourseSection } from '../../core/services/course-catalog.service';
import { PaymentService } from '../../core/services/payment.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({ selector:'app-cours-detail', standalone:true, imports:[RouterLink,CommonModule,FormsModule,IconComponent], template:`
<div class="min-h-screen" style="background:var(--bg-void)">
  <div class="bg-mesh"></div>
  <nav class="navbar scrolled"><div class="max-w-7xl mx-auto px-6 flex items-center gap-6 w-full h-full">
    <a routerLink="/" class="flex items-center gap-2.5 no-underline flex-shrink-0">
      <img src="assets/formini-logo.png" alt="Formini" class="h-10 w-auto"/>
    </a>
    <div class="flex-1"></div>
    <a routerLink="/catalogue" class="btn btn-ghost btn-sm">Catalogue</a>
    @if(authService.isAuthenticated){
      <a [routerLink]="dashboardLink()" class="btn btn-primary btn-sm">Dashboard</a>
    }@else{
      <a routerLink="/auth/login" class="btn btn-ghost btn-sm">Sign in</a>
      <a routerLink="/auth/register" class="btn btn-primary btn-sm">Get started</a>
    }
  </div></nav>

  <div class="max-w-7xl mx-auto px-6 pt-28 pb-16 relative z-10">
    <div class="grid lg:grid-cols-[1fr_360px] gap-12">
      <div>
        <div class="flex items-center gap-2 text-xs mb-5" style="color:var(--text-muted)">
          <a routerLink="/" class="no-underline transition-colors" style="color:var(--text-muted)">Home</a><span>/</span>
          <a routerLink="/catalogue" class="no-underline transition-colors" style="color:var(--text-muted)">Catalogue</a><span>/</span>
          <span style="color:var(--text-secondary)">{{course.title}}</span>
        </div>
        @if(course.bestseller){<span class="badge badge-violet mb-4 inline-flex">Bestseller</span>}
        <div class="rounded-2xl overflow-hidden mb-6 border" style="border-color:var(--border-subtle)">
          <div class="h-64 md:h-80 relative">
            <img [src]="course.image" [alt]="course.title" class="absolute inset-0 w-full h-full object-cover"/>
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"></div>
            <div class="absolute bottom-6 left-6 right-6">
              <div class="text-xs font-bold uppercase tracking-wider mb-2" style="color:var(--accent-cyan)">{{course.category}}</div>
              <h1 class="font-display font-bold leading-tight" style="font-size:clamp(1.75rem,4vw,2.75rem);color:white">{{course.title}}</h1>
            </div>
          </div>
        </div>
        <p class="text-base leading-relaxed mb-6" style="color:var(--text-secondary)">{{course.description}}</p>
        <div class="flex flex-wrap items-center gap-4 mb-6 text-sm" style="color:var(--text-secondary)">
          <span class="flex items-center gap-1"><app-icon name="star" [size]="15" class="text-[#fbbf24]"></app-icon><strong style="color:var(--accent-amber)">{{course.rating}}</strong><span>({{course.reviews}} ratings)</span></span>
          <span>{{course.students}} students</span><span>English / French</span><span>Updated May 2026</span>
        </div>
        <div class="flex flex-wrap gap-2 mb-8">
          <span class="badge badge-cyan">{{course.level}}</span>
          <span class="badge badge-violet">{{course.lessons}} lessons</span>
          <span class="badge badge-amber">{{course.duration}}</span>
          <span class="badge badge-emerald">Certificate</span>
        </div>
        <div class="flex items-center gap-4 mb-10">
          <div class="w-12 h-12 rounded-full avatar-gradient avatar flex-shrink-0 text-sm">{{course.instructorInitials}}</div>
          <div><a [routerLink]="['/trainers', trainerSlug()]" class="font-semibold no-underline hover:text-[var(--accent-cyan)]" style="color:var(--text-primary)">{{course.instructor}}</a><div class="text-xs" style="color:var(--text-muted)">Trainer on Formini</div></div>
        </div>

        <div class="glass-card-elevated p-6 mb-6">
          <h2 class="font-display font-bold text-lg mb-5" style="color:var(--text-primary)">What you'll learn</h2>
          <div class="grid sm:grid-cols-2 gap-3">
            @for(o of course.objectives;track o){
              <div class="flex items-start gap-2.5 text-sm" style="color:var(--text-secondary)"><app-icon name="check" [size]="15" class="flex-shrink-0 mt-0.5 text-[var(--accent-emerald)]"></app-icon>{{o}}</div>
            }
          </div>
        </div>

        <div class="glass-card-elevated p-6 mb-6">
          <div class="flex items-center justify-between mb-5">
            <h2 class="font-display font-bold text-lg" style="color:var(--text-primary)">Curriculum</h2>
            <span class="text-sm" style="color:var(--text-secondary)">{{course.lessons}} lessons / {{course.duration}}</span>
          </div>
          @for(s of sections;track s.title){
            <div class="mb-2">
              <div (click)="s.open=!s.open" class="flex items-center justify-between p-4 rounded-xl cursor-pointer transition-colors" style="background:var(--bg-elevated)">
                <span class="font-semibold text-sm" style="color:var(--text-primary)">{{s.title}}</span>
                <div class="flex items-center gap-3"><span class="text-xs" style="color:var(--text-muted)">{{s.count}} lessons</span><span style="color:var(--text-muted)">{{s.open ? 'Close' : 'Open'}}</span></div>
              </div>
              @if(s.open){
                <div class="mt-1 space-y-1">
                  @for(l of s.lessons;track l.title){
                    <div (click)="openPreview(l)" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors cursor-pointer" style="background:var(--bg-glass)">
                      <span class="text-xs font-semibold" style="color:var(--accent-cyan)">{{l.free?'Preview':'Lesson'}}</span>
                      <span class="flex-1 text-sm" style="color:var(--text-secondary)">{{l.title}}</span>
                      @if(l.free){<span class="badge badge-cyan text-[0.65rem] px-2 py-0.5">FREE</span>}
                      <span class="text-xs" style="color:var(--text-muted)">{{l.dur}}</span>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>

        <div class="glass-card-elevated p-6">
          <h2 class="font-display font-bold text-lg mb-5" style="color:var(--text-primary)">Student reviews</h2>
          <div class="grid sm:grid-cols-[auto_1fr] gap-8 items-center mb-8">
            <div class="text-center"><div class="font-display text-5xl font-black" style="color:#fbbf24">{{course.rating}}</div><div class="text-xs" style="color:var(--text-muted)">Course rating</div></div>
            <div class="space-y-2">
              @for(r of ratingBars;track r.stars){
                <div class="flex items-center gap-3 text-xs"><span class="w-8 text-right" style="color:var(--text-muted)">{{r.stars}} star</span><div class="flex-1 h-2 rounded-full overflow-hidden" style="background:var(--bg-elevated)"><div class="h-full rounded-full" style="background:#fbbf24" [style.width]="r.pct+'%'"></div></div><span class="w-8" style="color:var(--text-muted)">{{r.pct}}%</span></div>
              }
            </div>
          </div>

          @for(r of reviews;track r.name){
            <div class="py-5 border-b last:border-0" style="border-color:var(--border-subtle)">
              <div class="flex items-center gap-3 mb-3">
                <div class="avatar avatar-sm text-xs font-bold flex-shrink-0" [style.background]="r.gradient" style="color:#fff">{{r.initials}}</div>
                <div><div class="font-semibold text-sm" style="color:var(--text-primary)">{{r.name}}</div><div class="text-xs" style="color:#fbbf24">{{r.stars}}</div></div>
                <span class="ml-auto text-xs" style="color:var(--text-muted)">{{r.date}}</span>
              </div>
              <p class="text-sm leading-relaxed" style="color:var(--text-secondary)">{{r.text}}</p>
            </div>
          }

          @if(authService.isAuthenticated && authService.userRole==='CANDIDAT'){
            <div class="mt-6 pt-6 border-t" style="border-color:var(--border-subtle)">
              <h3 class="font-display font-bold mb-4" style="color:var(--text-primary)">Write a review</h3>
              <div class="flex gap-2 mb-3">
                @for(s of [1,2,3,4,5];track s){
                  <button (click)="newReviewStars.set(s)" class="transition-all" style="background:none;border:none;cursor:pointer" [style.color]="s<=newReviewStars()?'#fbbf24':'var(--text-muted)'" [attr.aria-label]="'Rate '+s+' stars'"><app-icon name="star" [size]="22"></app-icon></button>
                }
              </div>
              <textarea [(ngModel)]="newReviewText" class="form-input w-full mb-3" rows="3" placeholder="Share your experience with this course"></textarea>
              <button (click)="submitReview()" class="btn btn-primary" [disabled]="!newReviewText.trim()||newReviewStars()===0">Post review</button>
            </div>
          }
        </div>
      </div>

      <div class="lg:sticky lg:top-24 self-start">
        <div class="glass-card-elevated p-6">
          @if(previewVideo()){
            <div class="rounded-xl overflow-hidden mb-5" style="aspect-ratio:16/9">
              <iframe [src]="previewVideo()" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
            </div>
          }@else{
            <button class="h-48 w-full rounded-xl overflow-hidden mb-5 relative cursor-pointer group text-left" style="border:0;padding:0;background:var(--bg-elevated)" (click)="playIntro()">
              <img [src]="course.image" [alt]="course.title" class="absolute inset-0 w-full h-full object-cover"/>
              <div class="absolute inset-0 bg-black/45 group-hover:bg-black/55 transition-colors flex items-center justify-center">
                <span class="w-16 h-16 rounded-full flex items-center justify-center text-sm font-bold" style="background:var(--accent-violet);color:white">Play</span>
              </div>
            </button>
          }
          <div class="font-display text-3xl font-black mb-1" style="color:var(--text-primary)">
            {{course.price===0?'Free':('$'+course.price)}}
            @if(course.originalPrice){<span class="text-base font-normal line-through ml-2" style="color:var(--text-muted)">{{'$' + (course.originalPrice)}}</span>}
          </div>
          @if(course.price>0){<p class="text-xs mb-4" style="color:var(--accent-rose)">Limited-time learner price</p>}
          @if(!enrolled()){
            @if(course.price>0){
              <button (click)="startPaidEnrollment()" class="btn btn-cyan btn-lg btn-block mb-3">Enroll {{'$' + (course.price)}}</button>
            }@else{
              <button (click)="enroll()" class="btn btn-cyan btn-lg btn-block mb-3">Enroll now - free</button>
            }
            <button (click)="toggleWishlist()" class="btn btn-ghost btn-block mb-3 text-sm" [style.color]="wishlisted()?'#f43f5e':''">{{wishlisted()?'In wishlist':'Add to wishlist'}}</button>
          }@else{
            <a routerLink="/candidat/mes-cours" class="btn btn-primary btn-lg btn-block mb-3">Go to Course</a>
            <button (click)="shareCourse()" class="btn btn-ghost btn-block mb-3 text-sm">Share this course</button>
          }
          <p class="text-center text-xs mb-5" style="color:var(--text-muted)">30-day money-back guarantee</p>
          <ul class="space-y-2.5 text-sm" style="color:var(--text-secondary)">
            <li>{{course.duration}} on-demand video</li>
            <li>{{course.lessons}} downloadable resources</li>
            <li>Access on mobile and desktop</li>
            <li>Full lifetime access</li>
            <li>Certificate of completion</li>
          </ul>
          <div class="flex justify-center gap-4 mt-5 pt-5 border-t text-xs" style="border-color:var(--border-subtle)">
            <button (click)="shareCourse()" class="no-underline" style="color:var(--accent-cyan);background:none;border:none;cursor:pointer">Share</button>
            <a routerLink="/verify-certificate/demo" class="no-underline" style="color:var(--accent-cyan)">Verify</a>
            <button (click)="downloadSyllabus()" style="color:var(--accent-cyan);background:none;border:none;cursor:pointer">Syllabus PDF</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

@if(showPayment()){
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.8)">
    <div class="glass-card-elevated p-6 w-full max-w-md">
      <h3 class="font-display text-xl font-bold mb-4">Complete Payment</h3>
      <div class="p-4 rounded-xl mb-4" style="background:var(--bg-elevated)">
        <div class="flex justify-between mb-1"><span style="color:var(--text-secondary)">{{course.title}}</span></div>
        <div class="flex justify-between font-bold"><span>Total</span><span style="color:var(--accent-cyan)">{{'$' + (course.price)}}</span></div>
      </div>
      <div class="form-group"><label class="form-label">Card number</label><input class="form-input" placeholder="4242 4242 4242 4242" maxlength="19"/></div>
      <div class="grid grid-cols-2 gap-3 mb-4">
        <div class="form-group mb-0"><label class="form-label">Expiry</label><input class="form-input" placeholder="MM/YY"/></div>
        <div class="form-group mb-0"><label class="form-label">CVV</label><input class="form-input" placeholder="123"/></div>
      </div>
      <div class="flex gap-3">
        <button (click)="processPayment()" class="btn btn-primary flex-1">Pay {{'$' + (course.price)}}</button>
        <button (click)="showPayment.set(false)" class="btn btn-ghost flex-1">Cancel</button>
      </div>
      <p class="text-center text-xs mt-3" style="color:var(--text-muted)">Secured checkout / 30-day refund</p>
    </div>
  </div>
}

@if(selectedLesson()){
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.9)">
    <div class="glass-card-elevated p-6 w-full max-w-2xl">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-display font-bold text-lg">{{selectedLesson()!.title}}</h3>
        <button (click)="selectedLesson.set(null)" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:1.2rem">Close</button>
      </div>
      @if(selectedLesson()!.free){
        <div class="rounded-xl overflow-hidden mb-4" style="aspect-ratio:16/9;background:var(--bg-elevated)">
          <iframe [src]="freePreviewUrl" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
        </div>
        <p class="text-sm" style="color:var(--text-secondary)">This is a free preview lesson. Enroll to unlock all {{course.lessons}} lessons.</p>
      }@else{
        <div class="py-10 text-center" style="background:var(--bg-elevated);border-radius:12px">
          <p class="font-semibold mb-2" style="color:var(--text-primary)">This lesson is locked</p>
          <p class="text-sm mb-4" style="color:var(--text-muted)">Enroll in the course to unlock all content</p>
          <button (click)="selectedLesson.set(null);startPaidEnrollment()" class="btn btn-primary">Enroll now</button>
        </div>
      }
    </div>
  </div>
}
`})
export class CoursDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);
  private pdf = inject(PdfService);
  private catalog = inject(CourseCatalogService);
  private payments = inject(PaymentService);
  private sanitizer = inject(DomSanitizer);
  authService = inject(AuthService);

  enrolled = signal(false);
  wishlisted = signal(false);
  showPayment = signal(false);
  selectedLesson = signal<any>(null);
  previewVideo = signal<SafeResourceUrl | null>(null);
  newReviewText = '';
  newReviewStars = signal(0);
  freePreviewUrl = this.sanitizer.bypassSecurityTrustResourceUrl('https://www.youtube.com/embed/dQw4w9WgXcQ');

  course!: CourseCatalogItem;
  sections: CourseSection[] = [];
  ratingBars = [{stars:5,pct:74},{stars:4,pct:18},{stars:3,pct:5},{stars:2,pct:2},{stars:1,pct:1}];
  reviews = [
    {name:'Amine Ouali',initials:'AO',gradient:'linear-gradient(135deg,#7c3aed,#00e5ff)',stars:'5 stars',date:'May 2026',text:'Clear, practical, and structured around real projects.'},
    {name:'Youssef Belhaj',initials:'YB',gradient:'linear-gradient(135deg,#0891b2,#00e5ff)',stars:'5 stars',date:'Apr 2026',text:'The lessons are easy to follow and the resources are useful after the course.'},
    {name:'Nadia Benali',initials:'NB',gradient:'linear-gradient(135deg,#15803d,#4ade80)',stars:'4 stars',date:'Mar 2026',text:'Great course with a strong practical pace and polished examples.'},
  ];

  ngOnInit(): void {
    const course = this.catalog.findBySlug(this.route.snapshot.paramMap.get('slug'));
    if (!course) {
      this.toast.error('Course not found', 'This course is no longer available.');
      this.router.navigate(['/catalogue']);
      return;
    }
    this.course = course;
    this.sections = this.course.sections;
    this.refreshLocalState();
  }

  dashboardLink(): string {
    const map: Record<string, string> = {
      CANDIDAT: '/candidat/dashboard',
      FORMATEUR: '/formateur/dashboard',
      ADMIN: '/admin/dashboard',
    };
    return map[this.authService.userRole] ?? '/';
  }

  trainerSlug(): string {
    return this.course.instructor.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  startPaidEnrollment(): void {
    if (!this.ensureCandidateAuth()) return;
    this.showPayment.set(true);
  }

  enroll(): void {
    if (!this.ensureCandidateAuth()) return;
    this.catalog.enroll(this.course.slug, this.ownerKey());
    this.enrolled.set(true);
    this.toast.success('Enrolled', `Welcome to "${this.course.title}".`);
  }

  processPayment(): void {
    if (this.authService.canUseBackendSession()) {
      this.payments.checkout(this.course.id, this.course.price).subscribe({
        next: (response) => {
          if (response.data?.checkoutUrl) {
            window.location.href = response.data.checkoutUrl;
            return;
          }
          this.showPayment.set(false);
          this.enroll();
          this.toast.success('Payment recorded', response.data?.provider === 'simulated' ? 'Checkout is recorded in backend simulation mode.' : 'Your receipt was saved to your account.');
        },
        error: () => {
          this.showPayment.set(false);
          this.enroll();
          this.toast.warning('Demo checkout completed', 'Payment provider is unavailable, so this enrollment was completed locally.');
        },
      });
      return;
    }
    this.showPayment.set(false);
    this.enroll();
    this.toast.info('Demo checkout', 'This payment was simulated locally.');
  }

  toggleWishlist(): void {
    const list = this.readList('wishlist');
    const idx = list.indexOf(this.course.slug);
    if (idx >= 0) {
      list.splice(idx, 1);
      this.wishlisted.set(false);
      this.toast.info('Removed', 'Removed from wishlist.');
    } else {
      list.push(this.course.slug);
      this.wishlisted.set(true);
      this.toast.success('Saved', 'Added to your wishlist.');
    }
    localStorage.setItem('wishlist', JSON.stringify(list));
  }

  shareCourse(): void {
    const url = `https://formini.com/cours/${this.course.slug}`;
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    this.toast.success('Copied', 'Course link copied to clipboard.');
  }

  downloadSyllabus(): void {
    this.pdf.download(
      `${this.course.title} - Syllabus`,
      [
        `Instructor: ${this.course.instructor}`,
        `Level: ${this.course.level}`,
        `Duration: ${this.course.duration}`,
        `Lessons: ${this.course.lessons}`,
        '',
        'Curriculum',
        ...this.sections.flatMap((section) => [
          section.title,
          ...section.lessons.map((lesson) => `- ${lesson.title} (${lesson.dur})${lesson.free ? ' - free preview' : ''}`),
        ]),
      ],
      `${this.course.slug}-syllabus.pdf`
    );
    this.toast.success('Syllabus ready', 'The syllabus PDF has been downloaded.');
  }

  playIntro(): void {
    this.previewVideo.set(this.sanitizer.bypassSecurityTrustResourceUrl('https://www.youtube.com/embed/FTFaQWZBqQ8?autoplay=1'));
  }

  openPreview(lesson: any): void {
    this.selectedLesson.set(lesson);
  }

  submitReview(): void {
    if (!this.newReviewText.trim() || this.newReviewStars() === 0) return;
    const user = this.authService.currentUser();
    this.reviews.unshift({
      name: user ? `${user.prenom} ${user.nom}` : 'Anonymous',
      initials: user ? `${user.prenom[0]}${user.nom[0]}` : 'AN',
      gradient: 'linear-gradient(135deg,#7c3aed,#00e5ff)',
      stars: `${this.newReviewStars()} stars`,
      date: 'Just now',
      text: this.newReviewText,
    });
    this.newReviewText = '';
    this.newReviewStars.set(0);
    this.toast.success('Review posted', 'Thank you for your feedback.');
  }

  private refreshLocalState(): void {
    this.enrolled.set(this.catalog.isEnrolled(this.course.slug, this.ownerKey()));
    this.wishlisted.set(this.readList('wishlist').includes(this.course.slug));
  }

  private ensureCandidateAuth(): boolean {
    if (!this.authService.isAuthenticated) {
      this.toast.info('Sign in required', 'Please sign in before enrolling.');
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: `/cours/${this.course.slug}` } });
      return false;
    }
    if (this.authService.userRole !== 'CANDIDAT') {
      this.toast.info('Candidate account required', 'Only candidate accounts can enroll in courses.');
      return false;
    }
    return true;
  }

  private ownerKey(): string {
    const user = this.authService.currentUser();
    return user?.id || user?.email || 'guest';
  }

  private readList(key: string): string[] {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value.filter(Boolean).map(String) : [];
    } catch {
      return [];
    }
  }
}
