import { Component, signal, computed, OnInit, OnDestroy, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AuthService } from '../../../core/services/auth.service';
import { CourseCatalogItem, CourseCatalogService } from '../../../core/services/course-catalog.service';
import { ProgressService } from '../../../core/services/progress.service';

interface QuizQuestion {
  q: string;
  opts: string[];
  correct: number;
}

@Component({ selector:'app-quiz', standalone:true, imports:[RouterLink,CommonModule,IconComponent], template:`
<div class="min-h-screen bg-[var(--bg-void)] p-4">
  <div class="max-w-2xl mx-auto pt-6">
    <div class="flex items-center gap-4 mb-8">
      <a routerLink="/candidat/dashboard" class="btn btn-ghost btn-sm btn-icon" title="Back"><app-icon name="x" [size]="16"></app-icon></a>
      <div class="flex-1 font-semibold text-sm truncate">Quiz: {{quizTitle()}} <span class="text-xs font-normal text-[var(--text-muted)]">- {{sectionTitle()}}</span></div>
      <div class="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold font-mono" [class]="timeLeft()<120?'bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.2)] text-[#fbbf24]':'bg-[rgba(244,63,94,0.1)] border border-[rgba(244,63,94,0.2)] text-[#fb7185]'"> {{formatTime(timeLeft())}}</div>
    </div>
    @if(!submitted()){
      <div class="flex items-center justify-between text-sm text-[var(--text-muted)] mb-3">
        <span>Question <strong class="text-[var(--text-primary)]">{{currentQ()+1}}</strong> of {{questions.length}}</span>
        <span>{{answeredCount()}} answered</span>
      </div>
      <div class="h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden mb-6">
        <div class="h-full bg-gradient-to-r from-[var(--accent-violet)] to-[var(--accent-cyan)] rounded-full transition-all" [style.width]="((currentQ()+1)/questions.length*100)+'%'"></div>
      </div>
      <div class="flex gap-1.5 flex-wrap mb-6">
        @for(q of questions;track $index){<div class="w-2.5 h-2.5 rounded-full cursor-pointer transition-all" (click)="currentQ.set($index)" [class]="$index===currentQ()?'bg-[var(--accent-cyan)] scale-125':answers[$index]!==null?'bg-[var(--accent-violet)]':'bg-[var(--bg-elevated)]'"></div>}
      </div>
      <div class="glass-card-elevated p-7 mb-5">
        <div class="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4">Question {{currentQ()+1}}</div>
        <div class="font-display text-xl font-bold text-[var(--text-primary)] mb-7 leading-snug">{{questions[currentQ()].q}}</div>
        <div class="space-y-3">
          @for(opt of questions[currentQ()].opts;track $index){
            <div (click)="selectAnswer($index)" class="flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all"
              [class]="answers[currentQ()]===$index?'border-[var(--accent-violet)] bg-[rgba(124,58,237,0.08)]':'border-[var(--border-subtle)] bg-[var(--bg-glass)] hover:border-[rgba(0,229,255,0.3)] hover:bg-[rgba(0,229,255,0.03)]'">
              <div class="w-5 h-5 rounded-full border-2 flex-shrink-0 transition-all flex items-center justify-center text-white text-xs" [class]="answers[currentQ()]===$index?'border-[var(--accent-violet)] bg-[var(--accent-violet)]':'border-[var(--border-subtle)]'">@if(answers[currentQ()]===$index){<app-icon name="check" [size]="12"></app-icon>}</div>
              <span class="text-sm text-[var(--text-secondary)]">{{String.fromCharCode(65+$index)}}. {{opt}}</span>
            </div>
          }
        </div>
      </div>
      <div class="flex gap-3">
        <button (click)="prevQ()" class="btn btn-ghost flex-1" [disabled]="currentQ()===0">Previous</button>
        @if(currentQ()===questions.length-1){<button (click)="submit()" class="btn btn-cyan flex-2">Submit quiz</button>}
        @else{<button (click)="nextQ()" class="btn btn-primary flex-2">Next</button>}
      </div>
    } @else {
      <div class="glass-card-elevated p-10 text-center">
        <div class="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-6">Quiz complete!</div>
        <div class="relative inline-block mb-8">
          <div class="w-36 h-36 rounded-full flex items-center justify-center" style="background:conic-gradient({{score()>=70?'#10b981':'#f43f5e'}} {{score()*3.6}}deg, rgba(255,255,255,0.06) 0deg)">
            <div class="w-24 h-24 bg-[var(--bg-surface)] rounded-full flex flex-col items-center justify-center">
              <div class="font-display text-2xl font-black" [class]="score()>=70?'text-[#34d399]':'text-[#fb7185]'">{{score()}}%</div>
            </div>
          </div>
        </div>
        <h2 class="font-display text-2xl font-bold mb-3">{{score()>=90?'Outstanding!':score()>=70?'Great job!':'Keep practicing'}}</h2>
        <p class="text-[var(--text-secondary)] mb-8">{{score()>=70?'You passed! You earned '+xp()+' XP.':'You need 70% to pass. Review and try again.'}}</p>
        <div class="grid grid-cols-3 gap-4 mb-8">
          <div class="p-4 bg-[var(--bg-elevated)] rounded-xl"><div class="font-display text-xl font-bold text-[#34d399]">{{correct()}}</div><div class="text-xs text-[var(--text-muted)]">Correct</div></div>
          <div class="p-4 bg-[var(--bg-elevated)] rounded-xl"><div class="font-display text-xl font-bold text-[#fb7185]">{{questions.length-correct()}}</div><div class="text-xs text-[var(--text-muted)]">Wrong</div></div>
          <div class="p-4 bg-[var(--bg-elevated)] rounded-xl"><div class="font-display text-xl font-bold text-[#fbbf24]">+{{xp()}}</div><div class="text-xs text-[var(--text-muted)]">XP earned</div></div>
        </div>
        <div class="flex gap-3 justify-center flex-wrap">
          <button (click)="retake()" class="btn btn-ghost">Retake quiz</button>
          <a routerLink="/candidat/dashboard" class="btn btn-primary">Continue course</a>
          @if(score()>=70){<a routerLink="/candidat/certificats" class="btn btn-cyan">View certificates</a>}
        </div>
      </div>
    }
  </div>
</div>`})
export class QuizComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);
  private catalog = inject(CourseCatalogService);
  private progress = inject(ProgressService);

  String = String;
  quizTitle = signal('Course Quiz');
  sectionTitle = signal('Foundations');
  questions: QuizQuestion[] = [];
  answers: (number|null)[] = [];
  currentQ = signal(0);
  submitted = signal(false);
  timeLeft = signal(14 * 60 + 32);
  private timer: any;
  private courseSlug = '';

  answeredCount = computed(() => this.answers.filter((answer) => answer !== null).length);
  correct = computed(() => this.answers.filter((answer, index) => answer === this.questions[index]?.correct).length);
  score = computed(() => Math.round(this.correct() / Math.max(this.questions.length, 1) * 100));
  xp = computed(() => this.score() >= 90 ? 200 : 150);

  private readonly categoryQuestions: Record<string, Array<[string, string, string[]]>> = {
    'IA & ML': [
      ['Which step prevents an ML model from learning from test data?', 'Keeping train and test data separated', ['Training on every row before testing', 'Choosing the largest model', 'Removing all validation metrics']],
      ['For a classification problem, what is usually predicted?', 'A discrete class label', ['A raw HTML page', 'A database migration', 'A continuous invoice total only']],
      ['Why do ML teams evaluate models with metrics?', 'To measure performance on unseen data', ['To make files smaller', 'To replace data cleaning', 'To avoid feature engineering']],
    ],
    Informatique: [
      ['What is the purpose of modular application architecture?', 'Separating responsibilities into maintainable units', ['Putting all code in one file', 'Removing routing', 'Avoiding tests completely']],
      ['Why are API contracts important?', 'They define how frontend and backend exchange data', ['They replace authentication', 'They only control colors', 'They delete unused dependencies']],
      ['A protected route is mainly used to...', 'Restrict access based on authentication or role', ['Compress images', 'Rename variables', 'Generate random CSS']],
    ],
    Design: [
      ['What is the main value of a design system?', 'Consistency and reusable UI decisions', ['More random colors', 'Replacing user research', 'Removing all components']],
      ['Why is prototyping useful?', 'It tests interactions before implementation', ['It stores passwords', 'It compiles backend code', 'It replaces accessibility checks']],
      ['Auto layout helps with...', 'Responsive and consistent component spacing', ['SQL queries', 'Payment capture', 'Password hashing']],
    ],
    Cybersecurity: [
      ['What must define ethical security testing?', 'Clear authorization and scope', ['Testing any public system', 'Ignoring logs', 'Sharing private data']],
      ['Why is vulnerability reporting important?', 'It explains impact and remediation steps', ['It hides evidence', 'It replaces patches', 'It disables monitoring']],
      ['Least privilege means...', 'Users and services get only required permissions', ['Everyone is admin', 'Passwords are optional', 'Logs are deleted']],
    ],
    'Cloud & DevOps': [
      ['What does CI/CD improve?', 'Repeatable build, test, and deployment flow', ['Manual copying only', 'Database design only', 'Color palette consistency']],
      ['Why monitor production systems?', 'To detect health, performance, and incidents', ['To remove backups', 'To avoid testing', 'To hide errors']],
      ['Container orchestration helps teams...', 'Deploy and manage containerized workloads', ['Write essays', 'Create vector icons', 'Replace source control']],
    ],
    'Data Science': [
      ['What is the role of data cleaning?', 'Preparing reliable data for analysis', ['Adding random errors', 'Deleting all columns', 'Skipping validation']],
      ['A dashboard KPI should be...', 'Clear, measurable, and tied to a decision', ['Decorative only', 'Impossible to calculate', 'Hidden from users']],
      ['Why model a star schema?', 'To make analytical queries easier and more consistent', ['To encrypt images', 'To manage CSS', 'To write emails']],
    ],
    Mathematics: [
      ['Why are limits important in calculus?', 'They describe behavior near a value', ['They store database rows', 'They create UI icons', 'They replace equations']],
      ['A derivative commonly represents...', 'Rate of change', ['File size', 'User role', 'Payment status']],
      ['Linear algebra is useful for...', 'Vectors, matrices, and transformations', ['Only writing CSS', 'Email validation only', 'Deleting data']],
    ],
    Business: [
      ['A strong business dashboard should focus on...', 'Actionable metrics and decisions', ['Random decoration', 'Hidden assumptions', 'Unlabeled numbers']],
      ['Strategy work usually begins with...', 'Understanding goals, market, and constraints', ['Choosing button colors', 'Deleting customer data', 'Skipping measurement']],
      ['Revenue analysis should connect...', 'Pricing, volume, costs, and customer behavior', ['Only typography', 'Only file names', 'Only icons']],
    ],
    Marketing: [
      ['A conversion funnel measures...', 'How users move from awareness to action', ['Server RAM only', 'Password strength', 'Video duration only']],
      ['Audience research helps marketers...', 'Match message and offer to real needs', ['Ignore customer segments', 'Remove analytics', 'Avoid testing']],
      ['Campaign optimization depends on...', 'Measuring performance and iterating', ['Guessing forever', 'Deleting reports', 'Using one channel only']],
    ],
    Commerce: [
      ['A secure checkout flow should...', 'Validate payment state on the server', ['Trust only the browser', 'Skip receipts', 'Store raw card data']],
      ['Why track refunds and provider references?', 'For auditability and customer support', ['To hide transactions', 'To avoid accounting', 'To replace authentication']],
      ['Subscriptions require handling...', 'Lifecycle events such as renewal, cancellation, and failure', ['Only button hover states', 'Only course thumbnails', 'Only comments']],
    ],
    Languages: [
      ['Professional communication should prioritize...', 'Clarity, tone, and audience', ['Long confusing sentences', 'No structure', 'Random vocabulary']],
      ['In business email, the best subject line is...', 'Specific and action-oriented', ['Empty', 'Unrelated', 'Only emojis']],
      ['Presentation fluency improves with...', 'Practice, structure, and feedback', ['Avoiding speaking', 'Skipping preparation', 'Reading silently only']],
    ],
  };

  ngOnInit(): void {
    const raw = this.route.snapshot.paramMap.get('id') || '';
    const parsed = this.parseQuizId(raw);
    const course = this.resolveCourse(parsed.course);
    this.courseSlug = course.slug;
    const questions = this.buildCourseQuiz(course, parsed.section);
    this.questions = this.shuffle(questions).slice(0, Math.min(6, questions.length));
    this.answers = new Array(this.questions.length).fill(null);
    this.quizTitle.set(course.title);
    this.sectionTitle.set(this.resolveSectionTitle(course, parsed.section));
    this.timer = setInterval(() => { if (this.timeLeft() > 0) this.timeLeft.update(v => v - 1); else this.submit(); }, 1000);
  }

  ngOnDestroy(): void { clearInterval(this.timer); }
  formatTime(s: number): string { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  selectAnswer(i: number): void { if (!this.submitted()) this.answers[this.currentQ()] = i; }
  nextQ(): void { if (this.currentQ() < this.questions.length - 1) this.currentQ.update(v => v + 1); }
  prevQ(): void { if (this.currentQ() > 0) this.currentQ.update(v => v - 1); }

  submit(): void {
    clearInterval(this.timer);
    this.submitted.set(true);
    if (this.score() >= 70) {
      const raw = this.route.snapshot.paramMap.get('id') || this.courseSlug;
      localStorage.setItem(`quiz_passed_${raw}`, String(this.score()));
      this.issueLocalCertificate(this.courseSlug);
      const course = this.catalog.findBySlug(this.courseSlug);
      if (course && this.progress.canUseBackend()) {
        this.progress.finalizeCourse(course.id).subscribe({ error: () => undefined });
      }
    }
  }

  retake(): void {
    this.currentQ.set(0);
    this.submitted.set(false);
    this.timeLeft.set(14 * 60 + 32);
    clearInterval(this.timer);
    this.ngOnInit();
  }

  private buildCourseQuiz(course: CourseCatalogItem, requestedSection: string): QuizQuestion[] {
    const lessons = course.sections.flatMap((section) => section.lessons.map((lesson) => ({ ...lesson, section: section.title })));
    const section = course.sections.find((item) => this.slugify(item.title) === requestedSection) || course.sections[0];
    const category = this.categoryQuestions[course.category] || this.categoryQuestions[course.category.replace('Intelligence Artificielle', 'IA & ML')] || this.genericCategoryQuestions(course.category);
    const questions: QuizQuestion[] = category.map(([q, correct, wrong]) => this.makeQuestion(q, correct, wrong));

    course.objectives.slice(0, 4).forEach((objective) => {
      questions.push(this.makeQuestion(
        `In "${course.title}", which outcome is part of the expected learning objectives?`,
        objective,
        ['Memorize unrelated trivia', 'Skip practical work', 'Avoid feedback and assessment'],
      ));
    });

    if (section) {
      questions.push(this.makeQuestion(
        `Which lesson belongs to the "${section.title}" section?`,
        section.lessons[0]?.title || lessons[0]?.title || course.title,
        lessons.filter((lesson) => lesson.section !== section.title).slice(0, 3).map((lesson) => lesson.title),
      ));
    }

    lessons.slice(0, 3).forEach((lesson) => {
      questions.push(this.makeQuestion(
        `Why is "${lesson.title}" included in this course?`,
        `It supports the ${course.category} skills taught in the curriculum`,
        ['It is unrelated filler content', 'It replaces all hands-on practice', 'It only changes the course thumbnail'],
      ));
    });

    questions.push(this.makeQuestion(
      `What is the best way to pass assessments in "${course.title}"?`,
      'Complete the lessons, practice the skills, and review feedback',
      ['Guess every answer without studying', 'Skip the curriculum', 'Only read the course title'],
    ));

    return questions;
  }

  private makeQuestion(q: string, correct: string, wrong: string[]): QuizQuestion {
    const options = this.shuffle([correct, ...wrong.filter(Boolean).slice(0, 3)]);
    return { q, opts: options, correct: options.indexOf(correct) };
  }

  private resolveCourse(value: string): CourseCatalogItem {
    const bySlug = this.catalog.findBySlug(value);
    if (bySlug) return bySlug;
    const byId = this.catalog.allCourses().find((course) => course.id === value);
    return byId || this.catalog.allCourses()[0];
  }

  private resolveSectionTitle(course: CourseCatalogItem, requestedSection: string): string {
    return course.sections.find((section) => this.slugify(section.title) === requestedSection)?.title || course.sections[0]?.title || 'Foundations';
  }

  private parseQuizId(id: string): { course: string; section: string } {
    const aliases: Record<string,string> = { 'react-developer': 'react-developer-2025', 'python-data-science': 'data-analysis-python' };
    const parts = id.split('--');
    return { course: aliases[parts[0]] || parts[0] || 'machine-learning-az', section: this.slugify(parts[1] || '') };
  }

  private genericCategoryQuestions(category: string): Array<[string, string, string[]]> {
    return [
      [`What should a strong ${category} course assessment measure?`, 'Practical understanding of the course skills', ['Random memory unrelated to the lessons', 'Only UI color preference', 'Whether the learner skipped the course']],
      [`Why should ${category} learners practice with examples?`, 'Practice connects concepts to real work', ['It replaces all explanations', 'It makes feedback unnecessary', 'It avoids skill development']],
      [`What is a good study strategy for ${category}?`, 'Review lessons, take notes, and apply the ideas', ['Ignore mistakes', 'Skip assessments', 'Guess without reading']],
    ];
  }

  private slugify(value: string): string {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  private shuffle<T>(items: T[]): T[] { return [...items].sort(() => Math.random() - 0.5); }

  private issueLocalCertificate(courseSlug: string): void {
    const user = this.auth.currentUser();
    const owner = user?.id || user?.email || 'guest';
    const enrollmentKey = `formini_enrolled_courses_${owner}`;
    const progressKey = `formini_course_progress_${owner}`;
    const certKey = `formini_certificates_${owner}`;
    const enrolled = this.readArray(enrollmentKey);
    if (!enrolled.includes(courseSlug)) localStorage.setItem(enrollmentKey, JSON.stringify([...enrolled, courseSlug]));
    const progress = this.readObject(progressKey);
    progress[courseSlug] = 100;
    localStorage.setItem(progressKey, JSON.stringify(progress));
    const certs = this.readArray(certKey);
    if (!certs.some((cert:any) => cert.courseSlug === courseSlug)) {
      certs.push({ courseSlug, score: this.score(), issuedAt: new Date().toISOString(), code: `FORM-2026-${courseSlug.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)}` });
      localStorage.setItem(certKey, JSON.stringify(certs));
    }
  }

  private readArray(key: string): any[] { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } }
  private readObject(key: string): Record<string, number> { try { const value = JSON.parse(localStorage.getItem(key) || '{}'); return value && typeof value === 'object' ? value : {}; } catch { return {}; } }
}
