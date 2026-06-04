import { Component, signal, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';
import { CourseWorkflowService } from '../../../core/services/course-workflow.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-formateur-mes-cours',
  standalone: true,
  imports: [RouterLink, CommonModule, IconComponent],
  template: `
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">My Courses</h1><p style="color:var(--text-secondary)">Manage all your courses and track performance</p></div>
    <a routerLink="/formateur/creer-cours" class="btn btn-primary"><app-icon name="plus" [size]="16"></app-icon>Create New Course</a>
  </div>

  <!-- Stats -->
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#7c3aed,#00e5ff)"><div class="stat-value">{{courses.length}}</div><div class="stat-label">Total courses</div></div>
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#10b981,#059669)"><div class="stat-value">{{liveCourses()}}</div><div class="stat-label">Published</div></div>
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#f59e0b,#d97706)"><div class="stat-value">{{totalStudents()}}</div><div class="stat-label">Total students</div></div>
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#00e5ff,#0891b2)"><div class="stat-value">{{formatCurrency(totalRevenueValue())}}</div><div class="stat-label">Total revenue</div></div>
  </div>

  <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
    @for(c of courses;track c.id){
      <div class="glass-card-elevated overflow-hidden hover:-translate-y-1 transition-all">
        <div class="h-40 relative overflow-hidden">
          <img [src]="c.image" [alt]="c.title" class="absolute inset-0 w-full h-full object-cover"/>
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
          <span class="absolute top-3 left-3 badge" [class]="getStatusClass(c.status)">{{ getStatusText(c.status) }}</span>
          @if(c.status==='live'){<span class="absolute top-3 right-3 badge badge-cyan text-xs"> {{c.rating}}</span>}
        </div>
        <div class="p-5">
          <div class="text-xs font-bold uppercase tracking-wider mb-1.5" style="color:var(--accent-cyan)">{{c.category}}</div>
          <div class="font-display font-bold mb-2" style="color:var(--text-primary)">{{c.title}}</div>
          <div class="grid grid-cols-3 gap-3 text-center mb-4 py-3 border-y" style="border-color:var(--border-subtle)">
            <div><div class="font-bold text-sm" style="color:var(--text-primary)">{{c.students}}</div><div class="text-xs" style="color:var(--text-muted)">Students</div></div>
            <div><div class="font-bold text-sm" style="color:#34d399">{{formatCurrency(parseMoney(c.revenue))}}</div><div class="text-xs" style="color:var(--text-muted)">Revenue</div></div>
            <div><div class="font-bold text-sm" style="color:var(--text-primary)">{{c.lessons}}</div><div class="text-xs" style="color:var(--text-muted)">Lessons</div></div>
          </div>

          <!-- Completion bar -->
          <div class="mb-4">
            <div class="flex justify-between text-xs mb-1">
              <span style="color:var(--text-muted)">Avg completion</span>
              <span style="color:var(--text-primary)">{{c.completion}}%</span>
            </div>
            <div class="h-1.5 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
              <div class="h-full rounded-full" [style.background]="c.gradient" [style.width]="c.completion+'%'"></div>
            </div>
          </div>

          <div class="flex gap-2">
            <a routerLink="/formateur/creer-cours" [queryParams]="{ id: c.id }" class="btn btn-ghost btn-sm flex-1"><app-icon name="settings" [size]="15"></app-icon>Edit</a>
            <button (click)="showStats(c)" class="btn btn-ghost btn-sm flex-1"><app-icon name="chart" [size]="15"></app-icon>Stats</button>
            @if(c.status==='draft'){<button (click)="submitForReview(c)" class="btn btn-primary btn-sm"><app-icon name="check" [size]="15"></app-icon>Submit</button>}
          </div>
        </div>
      </div>
    }
  </div>
</div>

@if(statsModal()){
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.8)">
    <div class="glass-card-elevated p-6 w-full max-w-lg">
      <div class="flex items-center gap-4 mb-5">
        <img [src]="statsModal()!.image" [alt]="statsModal()!.title" class="w-12 h-10 rounded-xl object-cover"/>
        <div class="flex-1"><div class="font-display font-bold text-lg">{{statsModal()!.title}}</div><div class="text-sm" style="color:var(--text-muted)">Course analytics</div></div>
        <button (click)="statsModal.set(null)" style="background:none;border:none;color:var(--text-muted);cursor:pointer" title="Close"><app-icon name="x" [size]="18"></app-icon></button>
      </div>
      <div class="grid grid-cols-2 gap-3 mb-5">
        <div class="p-3 rounded-xl text-center" style="background:var(--bg-elevated)"><div class="font-bold text-xl" style="color:var(--accent-cyan)">{{statsModal()!.students}}</div><div class="text-xs" style="color:var(--text-muted)">Students</div></div>
        <div class="p-3 rounded-xl text-center" style="background:var(--bg-elevated)"><div class="font-bold text-xl" style="color:#34d399">{{formatCurrency(parseMoney(statsModal()!.revenue))}}</div><div class="text-xs" style="color:var(--text-muted)">Revenue</div></div>
        <div class="p-3 rounded-xl text-center" style="background:var(--bg-elevated)"><div class="font-bold text-xl" style="color:#fbbf24">{{statsModal()!.rating}}</div><div class="text-xs" style="color:var(--text-muted)">Rating</div></div>
        <div class="p-3 rounded-xl text-center" style="background:var(--bg-elevated)"><div class="font-bold text-xl" style="color:var(--accent-violet)">{{statsModal()!.completion}}%</div><div class="text-xs" style="color:var(--text-muted)">Completion</div></div>
      </div>
      <div class="p-4 rounded-xl mb-4" style="background:var(--bg-glass);border:1px solid var(--border-subtle)">
        <div class="text-sm font-bold mb-2">Monthly enrollments</div>
        <div class="flex items-end gap-1 h-16">
          @for(v of [40,55,70,62,80,95,100];track $index){
            <div class="flex-1 rounded-t" [style.min-height]="v+'%'" [style.background]="$index===6?'var(--accent-cyan)':'rgba(124,58,237,0.5)'"></div>
          }
        </div>
      </div>
      <button (click)="statsModal.set(null)" class="btn btn-ghost btn-block">Close</button>
    </div>
  </div>
}
  `
})
export class FormateurMesCoursComponent {
  private toast = inject(ToastService);
  private router = inject(Router);
  private workflow = inject(CourseWorkflowService);
  statsModal = signal<any>(null);

  private seedCourses = [
    {id:1,title:'Machine Learning A-Z',category:'IA & ML',image:'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#1e1b4b,#312e81)',status:'live',students:1240,revenue:'4,120',rating:'4.9',lessons:186,completion:78},
    {id:2,title:'The Complete React Developer',category:'Web Dev',image:'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#0891b2,#00e5ff)',status:'live',students:840,revenue:'2,680',rating:'4.8',lessons:240,completion:82},
    {id:3,title:'Figma Masterclass',category:'Design',image:'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#14532d,#15803d)',status:'live',students:480,revenue:'960',rating:'4.7',lessons:115,completion:91},
    {id:4,title:'NestJS Advanced Backend',category:'Web Dev',image:'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#3b0764,#7e22ce)',status:'review',students:280,revenue:'480',rating:'4.9',lessons:98,completion:68},
    {id:5,title:'TypeScript Deep Dive',category:'Web Dev',image:'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#1e3a5f,#2563eb)',status:'draft',students:0,revenue:'0',rating:'',lessons:45,completion:0},
  ];
  courses = this.loadCourses();

  liveCourses(){ return this.courses.filter(c=>c.status==='live').length; }
  totalStudents(){ return this.courses.reduce((a,c)=>a+c.students,0).toLocaleString(); }
  totalRevenueValue(){ return this.courses.reduce((a,c)=>a+this.parseMoney(c.revenue),0); }
  totalRevenue(){ return this.totalRevenueValue().toLocaleString(); }
  parseMoney(value: string | number): number { return Number(String(value ?? 0).replace(/[^0-9.-]/g, '')) || 0; }
  formatCurrency(value: number): string { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value); }

  getStatusClass(s: string) { return s==='live'?'badge-emerald':s==='review'?'badge-amber':'badge-gray'; }
  getStatusText(s: string) { return s==='live'?' Live':s==='review'?' In review':' Draft'; }

  showStats(c: any) { this.statsModal.set(c); }
  submitForReview(c: any) {
    if (c.managed) this.workflow.submitExistingForReview(c.id);
    c.status = 'review';
    this.toast.success('Submitted!','Course sent for admin review.');
  }

  private loadCourses() {
    const managed = this.workflow.listForCurrentTrainer().map((course) => ({
      id: course.id,
      title: course.title,
      category: course.category,
      image: course.image,
      gradient: 'linear-gradient(135deg,#0891b2,#00e5ff)',
      status: this.toTrainerStatus(course.status),
      students: course.students,
      revenue: course.revenue,
      rating: course.rating === '-' ? '' : course.rating,
      lessons: course.lessons,
      completion: course.completion,
      managed: true,
    }));
    return [...managed, ...this.seedCourses.filter((seed) => !managed.some((course) => course.title === seed.title))];
  }

  private toTrainerStatus(status: string) {
    if (status === 'published') return 'live';
    if (status === 'review') return 'review';
    return 'draft';
  }
}
