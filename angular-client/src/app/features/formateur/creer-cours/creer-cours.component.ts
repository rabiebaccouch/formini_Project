import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { CourseWorkflowService } from '../../../core/services/course-workflow.service';
import { DomSanitizer } from '@angular/platform-browser';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({ selector:'app-creer-cours', standalone:true, imports:[RouterLink,CommonModule,FormsModule,IconComponent], template:`
<div class="p-6 lg:p-8 max-w-4xl mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">Create New Course</h1><p style="color:var(--text-secondary)">Fill all sections and submit for admin review</p></div>
    <div class="flex gap-3">
      <button (click)="saveDraft()" class="btn btn-ghost btn-sm" [disabled]="saving()">
        @if(saving()){<span class="spinner"></span>}@else{} Save draft
      </button>
      <button (click)="submit()" class="btn btn-primary btn-sm" [disabled]="submitting()">
        @if(submitting()){<span class="spinner"></span>}@else{} Submit for review
      </button>
    </div>
  </div>

  <!-- Step indicator -->
  <div class="flex gap-0 mb-10">
    @for(s of steps;track s.n){
      <div class="flex items-center flex-1">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all"
            [style]="step()>s.n?'background:var(--accent-emerald);color:#fff':step()===s.n?'background:var(--accent-violet);color:#fff;box-shadow:0 0 20px rgba(124,58,237,0.4)':'background:var(--bg-elevated);color:var(--text-muted);border:1px solid var(--border-subtle)'">
            {{step()>s.n?'':s.n}}
          </div>
          <span class="text-sm font-medium hidden sm:block" [style.color]="step()===s.n?'var(--text-primary)':step()>s.n?'var(--accent-emerald)':'var(--text-muted)'">{{s.label}}</span>
        </div>
        @if(!$last){<div class="flex-1 h-0.5 mx-3" [style.background]="step()>s.n?'var(--accent-emerald)':'var(--border-subtle)'"></div>}
      </div>
    }
  </div>

  <!-- Step 1: Info -->
  @if(step()===1){
    <div class="space-y-5">
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-5"> Course Information</h2>
        <div class="form-group"><label class="form-label">Course title *</label><input [(ngModel)]="title" class="form-input" placeholder="e.g. The Complete Machine Learning Course 2025" (input)="updateSlug()"/></div>
        <div class="form-group"><label class="form-label">URL slug</label><div class="flex items-center gap-2"><span class="text-sm whitespace-nowrap" style="color:var(--text-muted)">formini.com/cours/</span><input [(ngModel)]="slug" class="form-input flex-1" placeholder="auto-generated"/></div></div>
        <div class="form-group"><label class="form-label">Short description *</label><input [(ngModel)]="shortDesc" class="form-input" placeholder="A compelling one-liner" maxlength="200"/><div class="form-hint">{{shortDesc.length}}/200</div></div>
        <div class="form-group"><label class="form-label">Full description *</label><textarea [(ngModel)]="desc" class="form-input min-h-[130px]" placeholder="Describe what students will learn"></textarea></div>
        <div class="grid sm:grid-cols-3 gap-4">
          <div class="form-group mb-0"><label class="form-label">Category *</label>
            <select [(ngModel)]="category" class="form-input"><option value="">Select</option>@for(c of categories;track c){<option>{{c}}</option>}</select></div>
          <div class="form-group mb-0"><label class="form-label">Level *</label>
            <select [(ngModel)]="level" class="form-input"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
          <div class="form-group mb-0"><label class="form-label">Language *</label>
            <select [(ngModel)]="lang" class="form-input"><option>French</option><option>English</option><option>Arabic</option></select></div>
        </div>
      </div>
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-4"> Pricing</h2>
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="form-group mb-0"><label class="form-label">Price ($)</label><input [(ngModel)]="price" type="number" min="0" class="form-input" placeholder="0 for free"/></div>
          <div class="form-group mb-0"><label class="form-label">Promo price ($)</label><input [(ngModel)]="promoPrice" type="number" min="0" class="form-input" placeholder="Optional"/></div>
        </div>
      </div>
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-4"> Learning Objectives</h2>
        <div class="space-y-2 mb-3">
          @for(o of objectives;track $index){
            <div class="flex gap-2">
              <input [(ngModel)]="objectives[$index]" class="form-input flex-1" placeholder="e.g. Build and deploy ML models"/>
              <button (click)="objectives.splice($index,1)" class="w-9 h-10 flex items-center justify-center rounded-lg flex-shrink-0" style="background:rgba(244,63,94,0.1);border:1px solid rgba(244,63,94,0.2);color:#fb7185" title="Remove objective"><app-icon name="x" [size]="15"></app-icon></button>
            </div>
          }
        </div>
        <button (click)="objectives.push('')" class="btn btn-ghost btn-sm">+ Add objective</button>
      </div>
      <div class="flex justify-end"><button (click)="step.set(2)" class="btn btn-primary btn-lg">Next: Curriculum </button></div>
    </div>
  }

  <!-- Step 2: Curriculum -->
  @if(step()===2){
    <div class="space-y-4">
      @for(s of sections;track s.id){
        <div class="glass-card-elevated p-5">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white" style="background:var(--accent-violet)">{{$index+1}}</div>
            <input [(ngModel)]="s.title" class="form-input flex-1 py-2" placeholder="Section title"/>
            <button (click)="removeSection($index)" class="btn btn-ghost btn-sm" style="color:#fb7185" title="Remove section"><app-icon name="x" [size]="15"></app-icon></button>
          </div>
          <div class="space-y-2 ml-10">
            @for(l of s.lessons;track l.id){
              <div class="flex items-center gap-3 p-3 rounded-lg border" style="background:var(--bg-glass);border-color:var(--border-subtle)">
                <select [(ngModel)]="l.type" class="form-input py-1.5 text-xs w-24">
                  <option>VIDEO</option><option>QUIZ</option><option>DOCUMENT</option><option>TEXTE</option>
                </select>
                <input [(ngModel)]="l.title" class="form-input flex-1 py-1.5 text-sm" placeholder="Lesson title"/>
                <input [(ngModel)]="l.videoUrl" class="form-input flex-1 py-1.5 text-sm" placeholder="YouTube/video URL (optional)"/>
                <label class="flex items-center gap-1.5 text-xs whitespace-nowrap" style="color:var(--text-muted)">
                  <input type="checkbox" [(ngModel)]="l.free"/> Free
                </label>
                <button (click)="removeLesson(s,$index)" style="background:none;border:none;color:#f43f5e;cursor:pointer" title="Remove lesson"><app-icon name="x" [size]="15"></app-icon></button>
              </div>
            }
            <button (click)="addLesson(s)" class="btn btn-ghost btn-sm text-xs">+ Add lesson</button>
          </div>
        </div>
      }
      <button (click)="addSection()" class="btn btn-ghost btn-block">+ Add section</button>
      <div class="flex gap-3 justify-between mt-4">
        <button (click)="step.set(1)" class="btn btn-ghost btn-lg"> Back</button>
        <button (click)="step.set(3)" class="btn btn-primary btn-lg">Next: Media </button>
      </div>
    </div>
  }

  <!-- Step 3: Media & Submit -->
  @if(step()===3){
    <div class="space-y-5">
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-5"> Course Media</h2>
        <div class="form-group"><label class="form-label">Course thumbnail URL</label><input [(ngModel)]="thumbnail" class="form-input" placeholder="https://"/></div>
        <div class="form-group mb-0"><label class="form-label">Intro video URL (YouTube embed or direct)</label><input [(ngModel)]="introVideo" class="form-input" placeholder="https://youtube.com/embed/"/></div>
        @if(introVideo){
          <div class="mt-4 rounded-xl overflow-hidden" style="aspect-ratio:16/9">
            <iframe [src]="getSafeUrl(introVideo)" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
          </div>
        }
      </div>
      <div class="glass-card-elevated p-6">
        <h2 class="font-display font-bold text-lg mb-5"> Course Summary</h2>
        <div class="space-y-2 text-sm" style="color:var(--text-secondary)">
          <div class="flex justify-between"><span>Title:</span><strong style="color:var(--text-primary)">{{title||'Not set'}}</strong></div>
          <div class="flex justify-between"><span>Category:</span><strong style="color:var(--text-primary)">{{category||'Not set'}}</strong></div>
          <div class="flex justify-between"><span>Level:</span><strong style="color:var(--text-primary)">{{level}}</strong></div>
          <div class="flex justify-between"><span>Language:</span><strong style="color:var(--text-primary)">{{lang}}</strong></div>
          <div class="flex justify-between"><span>Sections:</span><strong style="color:var(--text-primary)">{{sections.length}}</strong></div>
          <div class="flex justify-between"><span>Lessons:</span><strong style="color:var(--text-primary)">{{totalLessons()}}</strong></div>
          <div class="flex justify-between"><span>Price:</span><strong style="color:var(--text-primary)">{{price?'$'+price:'Free'}}</strong></div>
        </div>
      </div>
      <div class="flex gap-3 justify-between">
        <button (click)="step.set(2)" class="btn btn-ghost btn-lg"> Back</button>
        <div class="flex gap-3">
          <button (click)="saveDraft()" class="btn btn-ghost btn-lg" [disabled]="saving()"> Save Draft</button>
          <button (click)="submit()" class="btn btn-cyan btn-lg" [disabled]="submitting()"> Submit for Review</button>
        </div>
      </div>
    </div>
  }
</div>`
})
export class CreerCoursComponent implements OnInit {
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private courses = inject(CourseWorkflowService);
  private sanitizer = inject(DomSanitizer);

  step = signal(1);
  saving = signal(false);
  submitting = signal(false);
  title = ''; slug = ''; shortDesc = ''; desc = '';
  category = ''; level = 'Beginner'; lang = 'French';
  price = 0; promoPrice = 0;
  thumbnail = ''; introVideo = '';
  objectives: string[] = ['', ''];
  steps = [{n:1,label:'Information'},{n:2,label:'Curriculum'},{n:3,label:'Media & Review'}];
  categories = ['IA & ML','Web Development','Data Science','Design','Cybersecurity','Business','Marketing','Languages'];
  sections: any[] = [
    { id:1, title:'Introduction', lessons:[{id:1,type:'VIDEO',title:'Welcome to the course',videoUrl:'',free:true},{id:2,type:'DOCUMENT',title:'Course overview',videoUrl:'',free:true}]},
    { id:2, title:'Getting Started', lessons:[{id:3,type:'VIDEO',title:'Setup and installation',videoUrl:'',free:false}]}
  ];

  private editableCourses: Record<string, any> = {
    '1': { title:'Machine Learning A-Z', category:'IA & ML', level:'Intermediate', lang:'French', shortDesc:'Build practical machine learning models.', desc:'A complete course covering regression, classification, clustering, and deployment.', price:49 },
    '2': { title:'The Complete React Developer', category:'Web Development', level:'Intermediate', lang:'English', shortDesc:'Build modern React apps.', desc:'A hands-on React course with components, hooks, routing, and API integration.', price:39 },
    '3': { title:'Figma Masterclass', category:'Design', level:'Beginner', lang:'French', shortDesc:'Design systems and prototypes in Figma.', desc:'Master Figma workflows from interface basics to design system handoff.', price:29 },
    '4': { title:'NestJS Advanced Backend', category:'Web Development', level:'Advanced', lang:'English', shortDesc:'Advanced backend APIs with NestJS.', desc:'Build modular, tested, production-ready APIs with NestJS and TypeORM.', price:59 },
    '5': { title:'TypeScript Deep Dive', category:'Web Development', level:'Advanced', lang:'English', shortDesc:'Deep TypeScript patterns.', desc:'Advanced types, architecture, and maintainable frontend/backend TypeScript.', price:35 },
  };
  private editingId: string | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.queryParamMap.get('id');
    if (!id) return;
    const managed = this.courses.get(id);
    const course = managed || this.editableCourses[id];
    if (!course) return;
    this.editingId = managed?.id || null;
    this.title = course.title;
    this.category = course.category;
    this.level = course.level;
    this.lang = managed?.language || course.lang;
    this.shortDesc = course.shortDesc;
    this.desc = managed?.description || course.desc;
    this.price = course.price;
    this.promoPrice = managed?.promoPrice || 0;
    this.thumbnail = managed?.image || '';
    this.introVideo = managed?.introVideo || '';
    this.objectives = managed?.objectives?.length ? [...managed.objectives] : this.objectives;
    this.sections = managed?.sections?.length ? JSON.parse(JSON.stringify(managed.sections)) : this.sections;
    this.updateSlug();
  }

  updateSlug() { this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }
  addSection() { this.sections.push({id:Date.now(),title:'New Section',lessons:[]}); }
  removeSection(i: number) { this.sections.splice(i,1); }
  addLesson(s: any) { s.lessons.push({id:Date.now(),type:'VIDEO',title:'',videoUrl:'',free:false}); }
  removeLesson(s: any, i: number) { s.lessons.splice(i,1); }
  totalLessons() { return this.sections.reduce((a,s)=>a+s.lessons.length,0); }
  getSafeUrl(url: string) { return this.sanitizer.bypassSecurityTrustResourceUrl(url); }

  saveDraft() {
    this.saving.set(true);
    const saved = this.courses.saveDraft(this.toCoursePayload());
    this.editingId = saved.id;
    setTimeout(()=>{ this.saving.set(false); this.toast.success('Draft saved','Your course draft has been saved.'); },350);
  }
  submit() {
    if(!this.title||!this.category){this.toast.warning('Missing info','Please fill in the title and category.'); this.step.set(1); return;}
    this.submitting.set(true);
    const saved = this.courses.submitForReview(this.toCoursePayload());
    this.editingId = saved.id;
    setTimeout(()=>{
      this.submitting.set(false);
      this.toast.success('Submitted','Your course is now pending admin review.');
      this.router.navigate(['/formateur/mes-cours']);
    },350);
  }

  private toCoursePayload() {
    return {
      id: this.editingId || undefined,
      title: this.title,
      slug: this.slug,
      shortDesc: this.shortDesc,
      description: this.desc,
      category: this.category,
      level: this.level,
      language: this.lang,
      price: this.price,
      promoPrice: this.promoPrice,
      image: this.thumbnail,
      introVideo: this.introVideo,
      objectives: this.objectives,
      sections: this.sections,
    };
  }
}
