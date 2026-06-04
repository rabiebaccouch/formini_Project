import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink, FormsModule, IconComponent],
  template: `
<div class="min-h-screen grid lg:grid-cols-2" style="background:var(--bg-void)">

  <!-- Left visual panel -->
  <div class="hidden lg:flex flex-col justify-between p-14 relative overflow-hidden" style="background:linear-gradient(155deg,#08040f,#0a1628,#0c2010)">
    <div class="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full blur-[100px]" style="background:rgba(0,229,255,0.07)"></div>
    <div class="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full blur-[100px]" style="background:rgba(124,58,237,0.08)"></div>

    <div class="flex items-center gap-3 relative z-10">
      <img src="assets/formini-logo.png" alt="Formini" class="h-12 w-auto"/>
    </div>

    <div class="relative z-10">
      <div class="mb-10">
        <h2 class="font-display text-4xl font-black mb-4 leading-tight" style="color:var(--text-primary)">
          @if(selectedRole()==='CANDIDAT') { Start learning. Start growing. }
          @else { Share your expertise. Build your audience. }
        </h2>
        <p style="color:var(--text-secondary)">
          @if(selectedRole()==='CANDIDAT') { Join 24,000+ learners upskilling on Formini. }
          @else { Teach thousands of students and earn revenue from your knowledge. }
        </p>
      </div>

      <!-- Step-by-step preview -->
      <div class="space-y-3">
        @for(s of stepPreviews();track s.n){
          <div class="flex items-center gap-4 p-4 rounded-xl border transition-all"
            [style]="step()===s.n ? 'background:rgba(124,58,237,0.12);border-color:rgba(124,58,237,0.35)' : step()>s.n ? 'background:rgba(16,185,129,0.06);border-color:rgba(16,185,129,0.2)' : 'background:var(--bg-glass);border-color:var(--border-subtle)'">
            <div class="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              [style]="step()>s.n ? 'background:var(--accent-emerald);color:#fff' : step()===s.n ? 'background:var(--accent-violet);color:#fff' : 'background:var(--bg-elevated);color:var(--text-muted)'">
              @if(step()>s.n){<app-icon name="check" [size]="16"></app-icon>}@else{ {{s.n}} }
            </div>
            <div>
              <div class="font-semibold text-sm" [style.color]="step()===s.n?'var(--text-primary)':step()>s.n?'#34d399':'var(--text-muted)'">{{s.title}}</div>
              <div class="text-xs" style="color:var(--text-muted)">{{s.desc}}</div>
            </div>
          </div>
        }
      </div>
    </div>

    <div class="text-xs relative z-10" style="color:var(--text-muted)"> 256-bit encrypted - GDPR compliant - Never sold</div>
  </div>

  <!-- Right form panel -->
  <div class="flex flex-col justify-center items-center px-6 py-10 lg:px-14 overflow-y-auto">
    <div class="w-full max-w-[520px]">

      <a routerLink="/" class="flex items-center gap-2.5 mb-8 no-underline lg:hidden">
        <img src="assets/formini-logo.png" alt="Formini" class="h-10 w-auto"/>
      </a>

      <!-- Progress bar -->
      <div class="flex gap-1.5 mb-8">
        @for(s of totalSteps(); track s){
          <div class="flex-1 h-1 rounded-full transition-all duration-500"
            [style.background]="s<step()?'var(--accent-emerald)':s===step()?'var(--accent-violet)':'var(--bg-elevated)'">
          </div>
        }
      </div>

      <h1 class="font-display text-2xl font-bold mb-1" style="color:var(--text-primary)">
        @if(step()===1) { What brings you to Formini? }
        @if(step()===2) { Create your account }
        @if(step()===3 && selectedRole()==='CANDIDAT') { Your learning preferences }
        @if(step()===3 && selectedRole()==='FORMATEUR') { Professional profile }
        @if(step()===4 && selectedRole()==='FORMATEUR') { Teaching assessment }
      </h1>
      <p class="mb-6 text-sm" style="color:var(--text-secondary)">
        Already have an account? <a routerLink="/auth/login" class="no-underline font-semibold" style="color:var(--accent-cyan)">Sign in</a>
      </p>

      <!--  STEP 1 : Role selection  -->
      @if(step()===1){
        <div class="grid grid-cols-2 gap-4 mb-6">
          @for(role of roles;track role.value){
            <button type="button" (click)="selectedRole.set(role.value)"
              class="p-6 rounded-2xl border-2 transition-all text-center relative cursor-pointer"
              [style]="selectedRole()===role.value?'border-color:var(--accent-violet);background:rgba(124,58,237,0.08)':'border-color:var(--border-subtle);background:var(--bg-glass)'">
              @if(selectedRole()===role.value){<span class="absolute top-3 right-3 text-xs font-bold" style="color:#a78bfa"><app-icon name="check" [size]="16"></app-icon></span>}
              <div class="w-12 h-12 mx-auto mb-3 rounded-2xl flex items-center justify-center text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)"><app-icon [name]="role.icon" [size]="26"></app-icon></div>
              <div class="font-display font-bold mb-1" style="color:var(--text-primary)">{{role.label}}</div>
              <div class="text-xs leading-relaxed" style="color:var(--text-muted)">{{role.desc}}</div>
            </button>
          }
        </div>
        <button type="button" (click)="step.set(2)" class="btn btn-primary btn-lg btn-block">Continue -></button>
      }

      <!--  STEP 2 : Account details  -->
      @if(step()===2){
        <form [formGroup]="registerForm" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group mb-0">
              <label class="form-label">First name *</label>
              <input formControlName="prenom" class="form-input" placeholder="First name" [class.error]="rf['prenom'].invalid&&rf['prenom'].touched"/>
              @if(rf['prenom'].invalid&&rf['prenom'].touched){<div class="form-error">Required</div>}
            </div>
            <div class="form-group mb-0">
              <label class="form-label">Last name *</label>
              <input formControlName="nom" class="form-input" placeholder="Last name" [class.error]="rf['nom'].invalid&&rf['nom'].touched"/>
              @if(rf['nom'].invalid&&rf['nom'].touched){<div class="form-error">Required</div>}
            </div>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Email address *</label>
            <input formControlName="email" type="email" class="form-input" placeholder="your.name@gmail.com" autocomplete="email" [class.error]="rf['email'].invalid&&rf['email'].touched"/>
            @if(rf['email'].invalid&&rf['email'].touched){<div class="form-error">Use a real email address with a valid domain, for example name&#64;gmail.com</div>}
            <div class="form-hint">Use the real email you use in Chrome or Gmail. Demo emails like test&#64;example.com are rejected.</div>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Phone number *</label>
            <input formControlName="telephone" type="tel" class="form-input" placeholder="+216 XX XXX XXX" [class.error]="rf['telephone'].invalid&&rf['telephone'].touched"/>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Password *</label>
            <div class="relative">
              <input formControlName="motDePasse" [type]="showPwd()?'text':'password'" class="form-input pr-12"
                placeholder="Min. 8 chars, 1 uppercase, 1 number" (input)="updateStrength()"/>
              <button type="button" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--text-muted)" (click)="togglePwd()">{{showPwd()?'Hide':'Show'}}</button>
            </div>
            <div class="mt-2 flex gap-1">
              @for(i of [0,1,2,3];track i){
                <div class="flex-1 h-1 rounded-full transition-all" [style.background]="i<strengthScore()?strengthColor():'var(--bg-elevated)'"></div>
              }
            </div>
            <div class="text-xs mt-1" [style.color]="strengthColor()">{{strengthLabel()}}</div>
          </div>
          <div class="flex gap-3">
            <button type="button" (click)="step.set(1)" class="btn btn-ghost btn-lg flex-1"><- Back</button>
            <button type="button" (click)="goToStep3()" class="btn btn-primary btn-lg" style="flex:2">Continue -></button>
          </div>
        </form>
      }

      <!--  STEP 3 CANDIDATE : Learning preferences  -->
      @if(step()===3 && selectedRole()==='CANDIDAT'){
        <div class="space-y-5">
          <div class="form-group mb-0">
            <label class="form-label">What is your main learning goal? *</label>
            <div class="grid grid-cols-2 gap-3">
              @for(g of learningGoals;track g.value){
                <button type="button" (click)="learningGoal=g.value" class="p-4 rounded-xl border-2 text-left transition-all cursor-pointer hover-lift"
                  [style]="learningGoal===g.value?'border-color:var(--accent-cyan);background:rgba(0,229,255,0.06)':'border-color:var(--border-subtle);background:var(--bg-glass)'">
                  <div class="w-9 h-9 rounded-xl flex items-center justify-center mb-2 text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)"><app-icon [name]="g.icon" [size]="18"></app-icon></div>
                  <div class="text-sm font-semibold" [style.color]="learningGoal===g.value?'var(--accent-cyan)':'var(--text-primary)'">{{g.label}}</div>
                </button>
              }
            </div>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Current experience level</label>
            <div class="grid grid-cols-3 gap-3">
              @for(lvl of levels;track lvl.value){
                <button type="button" (click)="selectedLevel.set(lvl.value)" class="p-4 rounded-xl border-2 text-center transition-all cursor-pointer"
                  [style]="selectedLevel()===lvl.value?'border-color:var(--accent-violet);background:rgba(124,58,237,0.08)':'border-color:var(--border-subtle);background:var(--bg-glass)'">
                  <div class="w-9 h-9 mx-auto rounded-xl flex items-center justify-center mb-2 text-[var(--accent-violet)]" style="background:rgba(124,58,237,0.1)"><app-icon [name]="lvl.icon" [size]="18"></app-icon></div>
                  <div class="text-xs font-semibold" [style.color]="selectedLevel()===lvl.value?'#a78bfa':'var(--text-secondary)'">{{lvl.label}}</div>
                </button>
              }
            </div>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Topics you are interested in</label>
            <div class="flex flex-wrap gap-2">
              @for(t of interestTopics;track t){
                <button type="button" (click)="toggleTopic(t)"
                  class="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer"
                  [style]="selectedTopics.includes(t)?'background:var(--accent-violet);color:#fff;border-color:var(--accent-violet)':'background:var(--bg-glass);color:var(--text-secondary);border-color:var(--border-subtle)'">
                  {{t}}
                </button>
              }
            </div>
          </div>
          @if(step3Error()){<div class="p-3 rounded-xl text-sm" style="background:rgba(244,63,94,0.1);border:1px solid rgba(244,63,94,0.3);color:#fb7185">{{step3Error()}}</div>}
          <div class="flex gap-3">
            <button type="button" (click)="step.set(2)" class="btn btn-ghost btn-lg flex-1"><- Back</button>
            <button type="button" (click)="submitCandidateForm()" class="btn btn-cyan btn-lg" style="flex:2" [disabled]="isLoading()">
              @if(isLoading()){<span class="spinner"></span> Creating on backend...}@else{Create real account}
            </button>
          </div>
        </div>
      }

      <!--  STEP 3 TRAINER : Professional profile  -->
      @if(step()===3 && selectedRole()==='FORMATEUR'){
        <div class="space-y-4">
          <div class="form-group mb-0">
            <label class="form-label">Main subject / speciality *</label>
            <input [(ngModel)]="specialite" class="form-input" placeholder="e.g. Machine Learning, Web Development, UX Design"/>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Years of teaching or professional experience *</label>
            <div class="grid grid-cols-3 gap-2">
              @for(opt of expOptions;track opt.value){
                <button type="button" (click)="anneesExp=opt.value" class="p-3 rounded-xl border-2 text-center text-xs font-semibold transition-all cursor-pointer"
                  [style]="anneesExp===opt.value?'border-color:var(--accent-cyan);background:rgba(0,229,255,0.07);color:var(--accent-cyan)':'border-color:var(--border-subtle);background:var(--bg-glass);color:var(--text-secondary)'">
                  <div class="w-8 h-8 mx-auto rounded-xl flex items-center justify-center mb-1 text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)"><app-icon [name]="opt.icon" [size]="16"></app-icon></div>{{opt.label}}
                </button>
              }
            </div>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Skills & technical expertise *</label>
            <input [(ngModel)]="skills" class="form-input" placeholder="e.g. Python, TensorFlow, React, Docker, Figma..."/>
            <div class="form-hint">Separate with commas</div>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Courses you plan to create *</label>
            <div class="flex flex-wrap gap-2 mb-2">
              @for(c of plannedCourses;track c){
                <span class="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold" style="background:rgba(124,58,237,0.12);color:#a78bfa;border:1px solid rgba(124,58,237,0.25)">
                  {{c}}
                  <button (click)="removePlannedCourse(c)" style="background:none;border:none;cursor:pointer;color:#a78bfa;line-height:1">x</button>
                </span>
              }
            </div>
            <div class="flex gap-2">
              <input [(ngModel)]="newCourseInput" class="form-input flex-1 py-2 text-sm" placeholder="Add a course title and press Enter" (keyup.enter)="addPlannedCourse()"/>
              <button type="button" (click)="addPlannedCourse()" class="btn btn-ghost btn-sm px-4">+ Add</button>
            </div>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Professional background *</label>
            <textarea [(ngModel)]="background" class="form-input" rows="3"
              placeholder="Briefly describe your career, certifications, and teaching experience..."></textarea>
          </div>
          <div class="flex gap-3">
            <button type="button" (click)="step.set(2)" class="btn btn-ghost btn-lg flex-1"><- Back</button>
            <button type="button" (click)="goToStep4()" class="btn btn-primary btn-lg" style="flex:2">Continue -></button>
          </div>
        </div>
      }

      <!--  STEP 4 TRAINER : Teaching assessment / knowledge quiz  -->
      @if(step()===4 && selectedRole()==='FORMATEUR'){
        <div class="space-y-5">
          <div class="p-4 rounded-xl mb-2" style="background:rgba(0,229,255,0.05);border:1px solid rgba(0,229,255,0.15)">
            <div class="font-bold text-sm mb-1" style="color:var(--accent-cyan)"> Teaching Assessment</div>
            <div class="text-xs" style="color:var(--text-muted)">Answer a few questions to help us match you with the right students. Honest answers help us improve our platform.</div>
          </div>

          <!-- Q1: teaching style -->
          <div class="form-group mb-0">
            <label class="form-label font-bold">How do you prefer to structure your courses?</label>
            <div class="space-y-2 mt-2">
              @for(opt of teachingStyles;track opt.value){
                <label class="flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all"
                  [style]="teachingStyle===opt.value?'border-color:var(--accent-violet);background:rgba(124,58,237,0.07)':'border-color:var(--border-subtle);background:var(--bg-glass)'">
                  <input type="radio" [(ngModel)]="teachingStyle" [value]="opt.value" style="accent-color:var(--accent-violet)"/>
                  <div>
                    <div class="text-sm font-semibold" style="color:var(--text-primary)">{{opt.label}}</div>
                    <div class="text-xs" style="color:var(--text-muted)">{{opt.desc}}</div>
                  </div>
                </label>
              }
            </div>
          </div>

          <!-- Q2: availability -->
          <div class="form-group mb-0">
            <label class="form-label font-bold">How many hours per week can you dedicate to your courses?</label>
            <div class="grid grid-cols-2 gap-2 mt-2">
              @for(opt of availabilityOptions;track opt){
                <button type="button" (click)="weeklyHours=opt" class="p-3 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer"
                  [style]="weeklyHours===opt?'border-color:var(--accent-emerald);background:rgba(16,185,129,0.08);color:#34d399':'border-color:var(--border-subtle);background:var(--bg-glass);color:var(--text-secondary)'">
                  {{opt}}
                </button>
              }
            </div>
          </div>

          <!-- Q3: prior experience teaching -->
          <div class="form-group mb-0">
            <label class="form-label font-bold">Have you taught online before?</label>
            <div class="grid grid-cols-3 gap-3 mt-2">
              @for(opt of priorTeachingOptions;track opt.value){
                <button type="button" (click)="priorTeaching=opt.value" class="p-3 rounded-xl border-2 text-center text-xs font-semibold transition-all cursor-pointer"
                  [style]="priorTeaching===opt.value?'border-color:var(--accent-amber);background:rgba(245,158,11,0.08);color:#fbbf24':'border-color:var(--border-subtle);background:var(--bg-glass);color:var(--text-secondary)'">
                  <div class="w-8 h-8 mx-auto rounded-xl flex items-center justify-center mb-1 text-[var(--accent-amber)]" style="background:rgba(245,158,11,0.1)"><app-icon [name]="opt.icon" [size]="16"></app-icon></div>{{opt.label}}
                </button>
              }
            </div>
          </div>

          <!-- Q4: self-assessed knowledge level -->
          <div class="form-group mb-0">
            <label class="form-label font-bold">How would you rate your knowledge in {{specialite||'your subject'}}?</label>
            <div class="flex gap-2 mt-2">
              @for(n of [1,2,3,4,5,6,7,8,9,10];track n){
                <button type="button" (click)="knowledgeScore=n" class="flex-1 py-2.5 rounded-lg text-xs font-bold border-2 transition-all cursor-pointer"
                  [style]="knowledgeScore===n?'border-color:var(--accent-violet);background:var(--accent-violet);color:#fff':'border-color:var(--border-subtle);background:var(--bg-glass);color:var(--text-muted)'">
                  {{n}}
                </button>
              }
            </div>
            <div class="flex justify-between text-xs mt-1" style="color:var(--text-muted)"><span>Beginner</span><span>Expert</span></div>
          </div>

          <!-- Terms -->
          <label class="flex items-start gap-3 cursor-pointer p-3 rounded-xl border" style="border-color:var(--border-subtle)">
            <input type="checkbox" [(ngModel)]="agreed" class="mt-1" style="accent-color:var(--accent-violet)"/>
            <span class="text-sm" style="color:var(--text-secondary)">
              I agree to Formini's <a href="#" class="no-underline" style="color:var(--accent-cyan)">Terms of Service</a>, <a href="#" class="no-underline" style="color:var(--accent-cyan)">Privacy Policy</a>, and <a href="#" class="no-underline" style="color:var(--accent-cyan)">Trainer Code of Conduct</a>
            </span>
          </label>

          @if(step3Error()){<div class="p-3 rounded-xl text-sm" style="background:rgba(244,63,94,0.1);border:1px solid rgba(244,63,94,0.3);color:#fb7185">{{step3Error()}}</div>}

          <div class="flex gap-3">
            <button type="button" (click)="step.set(3)" class="btn btn-ghost btn-lg flex-1"><- Back</button>
            <button type="button" (click)="submitTrainerForm()" class="btn btn-cyan btn-lg" style="flex:2" [disabled]="isLoading()||!agreed">
              @if(isLoading()){<span class="spinner"></span> Sending to backend...}@else{Submit real application}
            </button>
          </div>

          <div class="text-center text-xs" style="color:var(--text-muted)">
            Your application will be reviewed by our team within 24-48 hours.
          </div>
        </div>
      }

      <p class="text-center text-xs mt-6" style="color:var(--text-muted)"> Your data is encrypted and never sold to third parties</p>
    </div>
  </div>
</div>
  `,
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  step = signal(1);
  selectedRole = signal<'CANDIDAT'|'FORMATEUR'>('CANDIDAT');
  selectedLevel = signal('DEBUTANT');
  showPwd = signal(false);
  togglePwd() { this.showPwd.set(!this.showPwd()); }
  isLoading = signal(false);
  step3Error = signal('');

  // Common
  agreed = false;

  // Candidate fields
  learningGoal = '';
  selectedTopics: string[] = [];

  // Trainer step 3
  specialite = '';
  anneesExp = '';
  skills = '';
  background = '';
  plannedCourses: string[] = [];
  newCourseInput = '';

  // Trainer step 4 (assessment)
  teachingStyle = '';
  weeklyHours = '';
  priorTeaching = '';
  knowledgeScore = 0;

  // Password strength
  strengthScore = signal(0);
  strengthColor = signal('#4b5563');
  strengthLabel = signal('Enter a password');

  registerForm: FormGroup = this.fb.group({
    prenom:     ['', [Validators.required, Validators.minLength(2)]],
    nom:        ['', [Validators.required, Validators.minLength(2)]],
    email:      ['', [Validators.required, Validators.email, RegisterComponent.realEmailValidator]],
    telephone:  ['', [Validators.required]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
  });
  get rf() { return this.registerForm.controls; }

  roles = [
    { value:'CANDIDAT' as const, icon:'book', label:'I want to learn', desc:'Enroll in expert courses, earn certificates and track your progress.' },
    { value:'FORMATEUR' as const, icon:'users', label:'I want to teach', desc:'Create and sell courses, build an audience and earn revenue.' },
  ];
  levels = [
    { value:'DEBUTANT', icon:'plus', label:'Beginner' },
    { value:'INTERMEDIAIRE', icon:'chart', label:'Intermediate' },
    { value:'AVANCE', icon:'certificate', label:'Advanced' },
  ];
  learningGoals = [
    { value:'career_change', icon:'dashboard', label:'Career change' },
    { value:'skill_upgrade', icon:'chart', label:'Skill upgrade' },
    { value:'personal', icon:'user', label:'Personal growth' },
    { value:'academic', icon:'book', label:'Academic study' },
  ];
  interestTopics = ['AI & Machine Learning','Web Development','Data Science','Cybersecurity','UI/UX Design','Mobile Dev','Cloud & DevOps','Business','Marketing','Languages'];
  expOptions = [
    { value:'<1', icon:'plus', label:'< 1 year' },
    { value:'1-3', icon:'book', label:'1-3 years' },
    { value:'3-5', icon:'chart', label:'3-5 years' },
    { value:'5-10', icon:'certificate', label:'5-10 years' },
    { value:'10+', icon:'users', label:'10+ years' },
    { value:'academia', icon:'dashboard', label:'Academic' },
  ];
  teachingStyles = [
    { value:'theory_first', label:'Theory first, then practice', desc:'Explain concepts deeply before hands-on exercises.' },
    { value:'project_based', label:'Project-based learning', desc:'Students build real projects from the very first lesson.' },
    { value:'mixed', label:'Mixed approach', desc:'Alternate between theory, demos and coding exercises.' },
    { value:'visual', label:'Visual & demonstration', desc:'Heavy use of diagrams, slides and live demos.' },
  ];
  availabilityOptions = ['1-3 h/week','3-5 h/week','5-10 h/week','10+ h/week'];
  priorTeachingOptions = [
    { value:'yes_online', icon:'message', label:'Yes, online' },
    { value:'yes_classroom', icon:'users', label:'Yes, in-person' },
    { value:'no', icon:'plus', label:'First time' },
  ];

  // Dynamic step list based on role
  totalSteps = () => this.selectedRole() === 'FORMATEUR' ? [1,2,3,4] : [1,2,3];
  stepPreviews = () => this.selectedRole() === 'FORMATEUR'
    ? [
        {n:1,title:'Choose your role',desc:'Candidate or trainer'},
        {n:2,title:'Account details',desc:'Name, email, password'},
        {n:3,title:'Professional profile',desc:'Experience, skills, courses'},
        {n:4,title:'Teaching assessment',desc:'Style, knowledge, availability'},
      ]
    : [
        {n:1,title:'Choose your role',desc:'Candidate or trainer'},
        {n:2,title:'Account details',desc:'Name, email, password'},
        {n:3,title:'Learning preferences',desc:'Goals, level, interests'},
      ];

  updateStrength() {
    const val = this.rf['motDePasse'].value as string || '';
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    this.strengthScore.set(score);
    const cfg = [
      {c:'#4b5563',l:'Enter a password'},{c:'#f43f5e',l:'Too weak'},
      {c:'#f59e0b',l:'Fair'},{c:'#0891b2',l:'Good'},{c:'#10b981',l:'Strong OK'},
    ];
    this.strengthColor.set(cfg[score].c);
    this.strengthLabel.set(cfg[score].l);
  }

  static realEmailValidator(control: AbstractControl): ValidationErrors | null {
    const value = String(control.value || '').trim().toLowerCase();
    if (!value) return null;
    const validShape = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value);
    const blockedDomains = ['example.com', 'example.org', 'example.net', 'test.com', 'mailinator.com', 'tempmail.com', 'localhost'];
    const domain = value.split('@')[1] || '';
    if (!validShape || blockedDomains.includes(domain) || domain.endsWith('.local')) return { realEmail: true };
    return null;
  }

  goToStep3() {
    this.registerForm.markAllAsTouched();
    if (this.registerForm.valid) this.step.set(3);
  }

  goToStep4() {
    if (!this.specialite.trim()) { this.step3Error.set('Please enter your main subject/speciality.'); return; }
    if (!this.anneesExp) { this.step3Error.set('Please select your years of experience.'); return; }
    if (!this.skills.trim()) { this.step3Error.set('Please list at least one skill or expertise area.'); return; }
    if (!this.background.trim()) { this.step3Error.set('Please provide a short professional background.'); return; }
    this.step3Error.set('');
    this.step.set(4);
  }

  toggleTopic(t: string) {
    const i = this.selectedTopics.indexOf(t);
    if (i >= 0) this.selectedTopics.splice(i, 1);
    else this.selectedTopics.push(t);
  }

  addPlannedCourse() {
    const v = this.newCourseInput.trim();
    if (v && !this.plannedCourses.includes(v)) this.plannedCourses.push(v);
    this.newCourseInput = '';
  }
  removePlannedCourse(c: string) { this.plannedCourses = this.plannedCourses.filter(x => x !== c); }

  submitCandidateForm() {
    if (!this.learningGoal) { this.step3Error.set('Please select a learning goal.'); return; }
    this.step3Error.set('');
    this._submit({
      role: 'CANDIDAT',
      objectifApprentissage: this.learningGoal,
      niveauExperience: this.selectedLevel(),
      domainesInteret: this.selectedTopics,
    });
  }

  submitTrainerForm() {
    if (!this.agreed) { this.toastService.warning('Required', 'Please accept the terms.'); return; }
    if (!this.teachingStyle) { this.step3Error.set('Please select your teaching style.'); return; }
    if (!this.weeklyHours) { this.step3Error.set('Please select your weekly availability.'); return; }
    if (!this.priorTeaching) { this.step3Error.set('Please answer the prior teaching question.'); return; }
    if (this.knowledgeScore === 0) { this.step3Error.set('Please rate your knowledge level.'); return; }
    this.step3Error.set('');
    this._submit({
      role: 'FORMATEUR',
      specialite: this.specialite,
      anneesExperience: this.anneesExp,
      competences: this.skills,
      bioProfessionnelle: this.background,
      coursPlannifies: this.plannedCourses,
      styleEnseignement: this.teachingStyle,
      disponibiliteHebdo: this.weeklyHours,
      enseignementPrecedent: this.priorTeaching,
      niveauConnaissance: this.knowledgeScore,
    });
  }

  private _submit(extra: any) {
    this.isLoading.set(true);
    const dto: any = {
      prenom: this.registerForm.value.prenom,
      nom: this.registerForm.value.nom,
      email: this.registerForm.value.email,
      telephone: this.registerForm.value.telephone,
      motDePasse: this.registerForm.value.motDePasse,
      ...extra,
    };
    this.authService.register(dto).subscribe({
      next: () => {
        this.isLoading.set(false);
        if (extra.role === 'FORMATEUR') {
          this.toastService.success('Application submitted', 'Your trainer account is waiting for admin approval.');
          this.authService.logout();
          return;
        }
        this.toastService.success('Account created!', `Welcome to Formini, ${dto.prenom}!`);
        this.router.navigate(['/candidat/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        const message = err?.status === 0
          ? 'Backend is not reachable. Start the NestJS backend to create a real database account.'
          : err?.error?.message || 'Please check your details and try again.';
        this.toastService.error('Registration failed', message);
      }
    });
  }
}



