import { Component, signal, computed, OnInit, inject } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { PdfService } from '../../../core/services/pdf.service';
import { CourseCatalogItem, CourseCatalogService, CourseSection } from '../../../core/services/course-catalog.service';
import { ProgressService } from '../../../core/services/progress.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

interface Lesson {
  id: number;
  title: string;
  dur: string;
  type: string;
  done: boolean;
  active: boolean;
  videoId: string;
  description: string;
}

interface Section { title: string; lessons: Lesson[]; }

@Component({ selector:'app-lecon', standalone:true, imports:[RouterLink,CommonModule,FormsModule,IconComponent], template:`
<div class="min-h-screen flex flex-col" style="background:var(--bg-void)">
  <div class="fixed top-0 left-0 right-0 z-50 h-[60px] flex items-center gap-4 px-5 border-b backdrop-blur-xl" style="background:rgba(8,12,20,0.97);border-color:var(--border-subtle)">
    <a [routerLink]="backLink()" class="btn btn-ghost btn-sm btn-icon flex-shrink-0" title="Back"><app-icon name="x" [size]="16"></app-icon></a>
    <div class="h-6 w-px" style="background:var(--border-subtle)"></div>
    <div class="font-semibold text-sm truncate flex-1" style="color:var(--text-primary)">
      {{currentCourse().title}} - {{currentLesson().title}}
    </div>
    <div class="flex items-center gap-2 flex-shrink-0">
      <span class="text-xs" style="color:var(--text-muted)">{{progressPct()}}% complete</span>
      <div class="w-24 h-1.5 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
        <div class="h-full rounded-full" style="background:linear-gradient(90deg,var(--accent-violet),var(--accent-cyan))" [style.width]="progressPct()+'%'"></div>
      </div>
    </div>
    <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style="background:linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))">{{userInitials()}}</div>
  </div>

  <div class="flex flex-1 pt-[60px]">
    <div class="flex-1 flex flex-col min-w-0">
      <div class="w-full bg-black relative" style="aspect-ratio:16/9;max-height:62vh">
        @if(currentLesson().videoId) {
          <iframe [src]="safeVideoUrl()" class="w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
        } @else {
          <div class="absolute inset-0 flex items-center justify-center" style="background:linear-gradient(135deg,#0d1220,#1a0a2e)">
            <div class="text-center"><app-icon name="play" [size]="42" class="mx-auto mb-4 text-[var(--accent-cyan)]"></app-icon><div class="text-sm" style="color:rgba(255,255,255,0.5)">Video not available</div></div>
          </div>
        }
      </div>

      <div class="p-5 border-b" style="border-color:var(--border-subtle)">
        <div class="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <span class="badge badge-violet text-xs">Lesson {{currentLessonIdx()+1}}</span>
              <span class="text-xs" style="color:var(--text-muted)">{{currentLesson().dur}}</span>
            </div>
            <h1 class="font-display text-xl font-bold mb-1" style="color:var(--text-primary)">{{currentLesson().title}}</h1>
            <div class="text-sm" style="color:var(--text-secondary)">{{currentCourse().instructor}}</div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button (click)="toggleBookmark()" class="btn btn-ghost btn-sm" [style.color]="bookmarked()?'var(--accent-amber)':''"><app-icon name="bookmark" [size]="15"></app-icon>{{bookmarked()?'Bookmarked':'Bookmark'}}</button>
            <button (click)="activeTab.set('Resources')" class="btn btn-ghost btn-sm"><app-icon name="folder" [size]="15"></app-icon>Resources</button>
            <button (click)="markComplete()" class="btn btn-sm" [class]="completed()?'btn-ghost':'btn-primary'" [disabled]="completed()">
              <app-icon [name]="completed()?'check':'play'" [size]="15"></app-icon>{{completed()?'Completed':'Mark complete'}}
            </button>
          </div>
        </div>
      </div>

      <div class="flex border-b" style="border-color:var(--border-subtle)">
        @for(t of tabs;track t){
          <button (click)="activeTab.set(t)" class="px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors" [style]="activeTab()===t?'color:var(--accent-cyan);border-color:var(--accent-cyan)':'color:var(--text-muted);border-color:transparent'">{{t}}</button>
        }
      </div>

      <div class="p-6 flex-1 overflow-y-auto">
        @if(activeTab()==='Overview'){
          <h3 class="font-display font-bold text-lg mb-4" style="color:var(--text-primary)">Lesson overview</h3>
          <p class="leading-relaxed mb-6" style="color:var(--text-secondary)">{{currentLesson().description}}</p>
          <h4 class="font-bold mb-3" style="color:var(--text-primary)">Key takeaways</h4>
          <ul class="space-y-2.5">
            @for(k of currentCourse().objectives;track k){
              <li class="flex items-start gap-2.5 text-sm" style="color:var(--text-secondary)">
                <app-icon name="check" [size]="15" class="text-[var(--accent-emerald)] mt-0.5 flex-shrink-0"></app-icon>{{k}}
              </li>
            }
          </ul>
        }
        @if(activeTab()==='Notes'){
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-display font-bold text-lg" style="color:var(--text-primary)">My Notes</h3>
            <div class="flex gap-2">
              <button (click)="saveNotes()" class="btn btn-primary btn-sm" [disabled]="notesSaved()">{{notesSaved()?'Saved':'Save notes'}}</button>
              <button (click)="downloadNotes()" class="btn btn-ghost btn-sm"><app-icon name="download" [size]="15"></app-icon>Download PDF</button>
            </div>
          </div>
          <textarea [(ngModel)]="notes" class="form-input w-full" style="min-height:200px" placeholder="Write your notes for this lesson"></textarea>
          <div class="mt-2 text-xs" style="color:var(--text-muted)">Notes are saved locally per lesson.</div>
        }
        @if(activeTab()==='Resources'){
          <h3 class="font-display font-bold text-lg mb-4" style="color:var(--text-primary)">Downloadable resources</h3>
          <div class="space-y-3">
            @for(r of resources();track r.name){
              <div class="flex items-center gap-4 p-4 rounded-xl border" style="background:var(--bg-glass);border-color:var(--border-subtle)">
                <app-icon [name]="r.icon" [size]="22" class="text-[var(--accent-cyan)]"></app-icon>
                <div class="flex-1"><div class="font-semibold text-sm" style="color:var(--text-primary)">{{r.name}}</div><div class="text-xs" style="color:var(--text-muted)">{{r.size}} - {{r.type}}</div></div>
                <a [href]="r.url" target="_blank" class="btn btn-ghost btn-sm"><app-icon name="download" [size]="15"></app-icon>Download</a>
              </div>
            }
          </div>
        }
        @if(activeTab()==='Discussion'){
          <h3 class="font-display font-bold text-lg mb-4" style="color:var(--text-primary)">Discussion ({{comments.length}} comments)</h3>
          <div class="mb-4">
            <textarea [(ngModel)]="newComment" class="form-input w-full min-h-[80px] mb-2" placeholder="Ask a question or share a thought"></textarea>
            <button (click)="postComment()" class="btn btn-primary btn-sm" [disabled]="!newComment.trim()">Post comment</button>
          </div>
          <div class="space-y-5">
            @for(c of comments;track c.id){
              <div class="flex gap-3">
                <div class="avatar avatar-sm text-xs font-bold flex-shrink-0" [style.background]="c.gradient" style="color:#fff">{{c.init}}</div>
                <div>
                  <div class="flex items-center gap-2 mb-1"><span class="font-semibold text-sm" style="color:var(--text-primary)">{{c.name}}</span>@if(c.instructor){<span class="badge badge-violet text-[0.65rem]">Instructor</span>}<span class="text-xs" style="color:var(--text-muted)">{{c.time}}</span></div>
                  <p class="text-sm leading-relaxed" style="color:var(--text-secondary)">{{c.text}}</p>
                  <button (click)="c.liked=!c.liked" class="text-xs mt-1" style="background:none;border:none;cursor:pointer" [style.color]="c.liked?'var(--accent-rose)':'var(--text-muted)'">{{c.likes + (c.liked?1:0)}} likes</button>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <div class="flex gap-3 p-5 border-t" style="border-color:var(--border-subtle)">
        <button (click)="prevLesson()" class="btn btn-ghost flex-1" [disabled]="currentLessonIdx()===0"><app-icon name="arrow-left" [size]="15"></app-icon>Previous lesson</button>
        <button (click)="nextLesson()" class="btn btn-primary flex-1" [disabled]="currentLessonIdx()>=allLessons().length-1">Next lesson<app-icon name="arrow-right" [size]="15"></app-icon></button>
      </div>
    </div>

    <aside class="hidden lg:flex flex-col w-[300px] border-l flex-shrink-0 overflow-y-auto" style="background:rgba(13,18,32,0.97);border-color:var(--border-subtle)">
      <div class="p-4 border-b" style="border-color:var(--border-subtle)">
        <div class="font-bold text-sm mb-2">{{currentCourse().title}}</div>
        <div class="h-1.5 rounded-full overflow-hidden mb-1" style="background:var(--bg-elevated)"><div class="h-full rounded-full" style="background:linear-gradient(90deg,var(--accent-violet),var(--accent-cyan))" [style.width]="progressPct()+'%'"></div></div>
        <div class="text-xs" style="color:var(--text-muted)">{{doneLessons()}} of {{allLessons().length}} lessons done</div>
      </div>
      @for(sec of sections();track sec.title){
        <div class="border-b" style="border-color:var(--border-subtle)">
          <div class="px-4 py-2.5 text-xs font-bold uppercase tracking-wider" style="color:var(--text-muted)">{{sec.title}}</div>
          @for(l of sec.lessons;track l.id){
            <div (click)="goToLesson(l)" class="flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors text-sm" [style]="l.active?'background:rgba(124,58,237,0.1);border-left:2px solid var(--accent-violet);color:var(--text-primary)':'color:var(--text-secondary)'">
              <div class="w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0" [style]="l.done?'background:var(--accent-emerald);color:#fff':l.active?'background:var(--accent-violet);color:#fff':'border:1px solid var(--border-subtle)'">
                @if(l.done){<app-icon name="check" [size]="12"></app-icon>}
              </div>
              <span class="flex-1 truncate">{{l.title}}</span><span class="text-xs flex-shrink-0" style="color:var(--text-muted)">{{l.dur}}</span>
            </div>
          }
        </div>
      }
    </aside>
  </div>
</div>`
})
export class LeconComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private sanitizer = inject(DomSanitizer);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private pdf = inject(PdfService);
  private catalog = inject(CourseCatalogService);
  private progress = inject(ProgressService);

  activeTab = signal('Overview');
  tabs = ['Overview', 'Notes', 'Discussion', 'Resources'];
  bookmarked = signal(false);
  notesSaved = signal(false);
  notes = '';
  newComment = '';
  lessons = signal<Lesson[]>([]);
  sections = signal<Section[]>([]);
  course = signal<CourseCatalogItem | null>(null);
  private lessonIdx = signal(0);

  comments: any[] = [
    {id:1,name:'Youssef Belhaj',init:'YB',gradient:'linear-gradient(135deg,#0891b2,#00e5ff)',time:'3h ago',instructor:false,text:'Great explanation. The practical examples helped me understand the concept.', likes:12, liked:false},
    {id:2,name:'Course Instructor',init:'CI',gradient:'linear-gradient(135deg,#7c3aed,#a855f7)',time:'2h ago',instructor:true,text:'Make sure to practice with the resources before moving to the quiz.', likes:8, liked:false},
  ];

  userInitials = computed(() => { const u = this.auth.currentUser(); return u ? `${u.prenom?.[0] || ''}${u.nom?.[0] || ''}`.toUpperCase() : '?'; });
  backLink = computed(() => `/${this.auth.userRole === 'FORMATEUR' ? 'formateur' : 'candidat'}/mes-cours`);
  currentCourse = computed(() => this.course() ?? this.catalog.getBySlug('machine-learning-az'));
  currentLessonIdx = computed(() => this.lessonIdx());
  allLessons = computed(() => this.lessons());
  currentLesson = computed(() => this.lessons()[this.lessonIdx()] ?? this.emptyLesson());
  completed = computed(() => this.currentLesson().done);
  doneLessons = computed(() => this.lessons().filter((lesson) => lesson.done).length);
  progressPct = computed(() => Math.round((this.doneLessons() / Math.max(this.lessons().length, 1)) * 100));
  safeVideoUrl = computed((): SafeResourceUrl => this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${this.currentLesson().videoId}?rel=0&modestbranding=1`));
  resources = computed(() => [
    { icon: 'file', name: `${this.currentCourse().category} study guide`, size: '1.8 MB', type: 'PDF', url: 'https://developer.mozilla.org/' },
    { icon: 'code', name: `${this.currentCourse().title} practice files`, size: 'Online', type: 'Workspace', url: 'https://github.com/' },
  ]);

  ngOnInit() {
    const requestedSlug = this.route.snapshot.paramMap.get('id') || '';
    const course = this.catalog.findBySlug(requestedSlug);
    if (!course) {
      this.toast.error('Course not found', 'This course is no longer available.');
      this.router.navigate([this.backLink()]);
      return;
    }
    this.course.set(course);
    this.lessons.set(this.buildLessons(course));
    this.rebuildSections(course.sections);
    this.loadLessonState();
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');
    this.bookmarked.set(bookmarks.includes(course.slug));
  }

  goToLesson(lesson: Lesson) {
    const index = this.lessons().findIndex((item) => item.id === lesson.id);
    if (index < 0) return;
    this.lessonIdx.set(index);
    this.setActiveLesson(index);
    this.loadLessonState();
  }

  prevLesson() {
    if (this.lessonIdx() <= 0) return;
    this.goToLesson(this.lessons()[this.lessonIdx() - 1]);
  }

  nextLesson() {
    if (this.lessonIdx() >= this.lessons().length - 1) return;
    this.goToLesson(this.lessons()[this.lessonIdx() + 1]);
  }

  markComplete() {
    if (this.completed()) return;
    const updated = this.lessons().map((lesson, index) => index === this.lessonIdx() ? { ...lesson, done: true } : lesson);
    this.lessons.set(updated);
    this.persistDoneLessons();
    this.catalog.setProgress(this.currentCourse().slug, this.ownerKey(), this.progressPct());
    this.syncBackendLessonProgress();
    this.rebuildSections(this.currentCourse().sections);
    this.toast.success('Lesson completed', 'Your progress has been saved.');
    const isSectionEnd = (this.lessonIdx() + 1) % 3 === 0 || this.lessonIdx() === this.lessons().length - 1;
    setTimeout(() => {
      if (isSectionEnd && confirm('Section complete. Take the quiz now?')) this.router.navigate(['/candidat/quiz', this.currentCourse().slug]);
      else this.nextLesson();
    }, 500);
  }

  toggleBookmark() {
    const slug = this.currentCourse().slug;
    const bookmarks: string[] = JSON.parse(localStorage.getItem('bookmarks') || '[]');
    const idx = bookmarks.indexOf(slug);
    if (idx >= 0) { bookmarks.splice(idx, 1); this.bookmarked.set(false); this.toast.info('Removed', 'Bookmark removed.'); }
    else { bookmarks.push(slug); this.bookmarked.set(true); this.toast.success('Bookmarked', 'Lesson bookmarked.'); }
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
  }

  saveNotes() {
    localStorage.setItem(this.notesKey(), this.notes);
    this.notesSaved.set(true);
    this.toast.success('Notes saved', 'Your notes have been saved locally.');
    setTimeout(() => this.notesSaved.set(false), 3000);
  }

  downloadNotes() {
    if (!this.notes.trim()) { this.toast.warning('No notes', 'Write some notes first.'); return; }
    this.pdf.download(`Notes - ${this.currentLesson().title}`, [
      `Course: ${this.currentCourse().title}`,
      `Lesson: ${this.currentLesson().title}`,
      '',
      ...this.notes.split('\n'),
    ], `notes-${this.currentLesson().title.replace(/\s+/g, '-')}.pdf`);
    this.toast.success('Downloaded', 'Notes saved as PDF.');
  }

  postComment() {
    if (!this.newComment.trim()) return;
    const u = this.auth.currentUser();
    this.comments.unshift({
      id: Date.now(),
      name: u ? `${u.prenom} ${u.nom}` : 'Anonymous',
      init: u ? `${u.prenom?.[0] || ''}${u.nom?.[0] || ''}`.toUpperCase() : 'AN',
      gradient: 'linear-gradient(135deg,#7c3aed,#00e5ff)',
      time: 'Just now',
      instructor: false,
      text: this.newComment.trim(),
      likes: 0,
      liked: false,
    });
    this.newComment = '';
    this.toast.success('Comment posted', '');
  }

  private buildLessons(course: CourseCatalogItem): Lesson[] {
    const done = new Set(this.readDoneLessons(course.slug));
    return course.sections.flatMap((section) => section.lessons).map((lesson, index) => ({
      id: index + 1,
      title: lesson.title,
      dur: lesson.dur,
      type: 'VIDEO',
      done: done.has(String(index + 1)),
      active: index === 0,
      videoId: this.videoIdFor(course.slug, index),
      description: `${course.description} This lesson focuses on ${lesson.title.toLowerCase()} with practical examples and checkpoints.`,
    }));
  }

  private rebuildSections(courseSections: CourseSection[]) {
    const lessons = this.lessons();
    const next: Section[] = [];
    let cursor = 0;
    courseSections.forEach((section, index) => {
      const size = Math.max(1, section.lessons.length);
      next.push({ title: section.title || `Section ${index + 1}`, lessons: lessons.slice(cursor, cursor + size) });
      cursor += size;
    });
    if (cursor < lessons.length) next.push({ title: `Section ${next.length + 1}`, lessons: lessons.slice(cursor) });
    this.sections.set(next);
  }

  private setActiveLesson(index: number) {
    this.lessons.set(this.lessons().map((lesson, idx) => ({ ...lesson, active: idx === index })));
    this.rebuildSections(this.currentCourse().sections);
  }

  private loadLessonState() {
    this.notes = localStorage.getItem(this.notesKey()) || '';
    this.notesSaved.set(false);
  }

  private persistDoneLessons() {
    const done = this.lessons().filter((lesson) => lesson.done).map((lesson) => String(lesson.id));
    localStorage.setItem(this.doneKey(this.currentCourse().slug), JSON.stringify(done));
  }

  private readDoneLessons(slug: string): string[] {
    try { return JSON.parse(localStorage.getItem(this.doneKey(slug)) || '[]'); } catch { return []; }
  }

  private doneKey(slug: string): string {
    return `formini_lesson_done_${this.ownerKey()}_${slug}`;
  }

  private notesKey(): string {
    return `notes_${this.ownerKey()}_${this.currentCourse().slug}_${this.currentLesson().id}`;
  }

  private ownerKey(): string {
    const user = this.auth.currentUser() as any;
    return user?.id || user?.email || 'guest';
  }

  private videoIdFor(slug: string, index: number): string {
    const videos: Record<string, string[]> = {
      'machine-learning-az': ['ukzFI9rgwfU', 'HcqpanDadyQ', '7eh4d6sabA0'],
      'math-superieur': ['WUvTyaaNkzM', 'OmJ-4B-mS-Y', 'LyGKycYT2v0'],
      'react-developer-2025': ['SqcY0GlETPk', '7fPXI_MnBOY', 'TNhaISOUy6Q'],
      'figma-masterclass': ['FTFaQWZBqQ8', 'dXQ7IHkTiMM', 'TyaGpGDFczw'],
      'ethical-hacking': ['3Kq1MIfTWCE', '4t4kBkMsDbQ', 'ciNHn38EyRU'],
      'data-analysis-python': ['_uQrJ0TkZlc', 'QUT1VHiLmmI', 'vmEHCJofslg'],
    };
    const list = videos[slug] || ['FTFaQWZBqQ8', 'ysz5S6PUM-U', 'HcqpanDadyQ'];
    return list[index % list.length];
  }

  private emptyLesson(): Lesson {
    return { id: 0, title: 'Lesson', dur: '0:00', type: 'VIDEO', done: false, active: true, videoId: 'FTFaQWZBqQ8', description: '' };
  }

  private syncBackendLessonProgress(): void {
    if (!this.progress.canUseBackend()) return;
    const courseId = this.currentCourse().id;
    const lessonId = String(this.currentLesson().id);
    this.progress.markLesson(courseId, lessonId, true).subscribe({ error: () => undefined });
  }
}
