import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExportService } from '../../../core/services/export.service';
import { CourseWorkflowService } from '../../../core/services/course-workflow.service';
import { ApiService } from '../../../core/services/api.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({ selector:'app-admin-courses', standalone:true, imports:[CommonModule,FormsModule,IconComponent], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">Courses Management</h1><p class="text-[var(--text-secondary)]">Review, approve, and manage all platform courses</p></div>
    <div class="admin-filter-bar admin-course-toolbar">
      <input [ngModel]="search()" (ngModelChange)="setSearch($event)" placeholder="Search courses..." class="form-input py-2 text-sm admin-course-search"/>
      <select [ngModel]="statusFilter()" (ngModelChange)="setStatus($event)" class="form-input form-select py-2 text-sm admin-course-filter"><option value="">All status</option><option>Published</option><option>Under Review</option><option>Draft</option><option>Rejected</option></select>
      <select [ngModel]="categoryFilter()" (ngModelChange)="setCategory($event)" class="form-input form-select py-2 text-sm admin-course-filter"><option value="">All categories</option>@for(category of categories(); track category){<option>{{category}}</option>}</select>
      <button type="button" (click)="clearFilters()" class="btn btn-ghost btn-sm admin-action-btn" [disabled]="!hasFilters()"><app-icon name="x" [size]="14"></app-icon>Clear</button>
      <button type="button" (click)="exportCourses()" class="btn btn-primary btn-sm admin-action-btn"><app-icon name="download" [size]="15"></app-icon>Export CSV</button>
      <button type="button" (click)="startAddCourse()" class="btn btn-cyan btn-sm admin-action-btn"><app-icon name="plus" [size]="15"></app-icon>Add Course</button>
    </div>
  </div>
  <div class="glass-card-elevated overflow-hidden">
    <div class="overflow-x-auto">
      <table class="data-table">
        <thead><tr><th>Course</th><th>Trainer</th><th>Category</th><th>Students</th><th>Rating</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>@for(c of filtered();track c.id){<tr>
          <td><div class="flex items-center gap-3"><img [src]="c.image" [alt]="c.title" class="w-10 h-8 rounded-lg object-cover flex-shrink-0"/><div class="font-semibold text-sm text-[var(--text-primary)] max-w-[180px] truncate">{{c.title}}</div></div></td>
          <td class="text-sm">{{c.trainer}}</td><td class="text-sm text-[var(--text-muted)]">{{c.category}}</td>
          <td class="text-sm font-semibold">{{c.students.toLocaleString()}}</td><td class="text-sm"><span class="text-[#fbbf24] inline-flex items-center gap-1"><app-icon name="star" [size]="13"></app-icon>{{c.rating}}</span></td>
          <td><span class="badge text-[0.65rem]" [class]="c.status==='Published'?'badge-emerald':c.status==='Under Review'?'badge-amber':c.status==='Rejected'?'badge-rose':'badge-gray'">{{c.status}}</span></td>
          <td><div class="flex gap-1.5">
            @if(c.status==='Under Review'){<button (click)="approve(c)" class="px-2.5 py-1 text-xs bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.3)] text-[#34d399] rounded-lg inline-flex items-center gap-1"><app-icon name="check" [size]="13"></app-icon>Approve</button><button (click)="reject(c)" class="px-2.5 py-1 text-xs bg-[rgba(244,63,94,0.1)] border border-[rgba(244,63,94,0.3)] text-[#fb7185] rounded-lg inline-flex items-center gap-1"><app-icon name="x" [size]="13"></app-icon>Reject</button>}
            <button (click)="viewCourse.set(c)" class="btn btn-ghost btn-sm"><app-icon name="search" [size]="14"></app-icon>View</button>
          </div></td>
        </tr>}</tbody>
      </table>
    </div>
    <div class="flex items-center justify-between p-4 border-t" style="border-color:var(--border-subtle)">
      <span class="text-xs text-[var(--text-muted)]">Page {{page()}} of {{totalPages()}} - {{totalCount()}} courses</span>
      <div class="flex gap-2"><button (click)="prevPage()" class="btn btn-ghost btn-sm" [disabled]="page()===1">Prev</button><button (click)="nextPage()" class="btn btn-ghost btn-sm" [disabled]="page()===totalPages()">Next</button></div>
    </div>
  </div>

  @if(viewCourse()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.72)">
      <div class="glass-card-elevated p-6 w-full max-w-2xl">
        <div class="flex items-center justify-between mb-5"><h2 class="font-display text-xl font-bold">{{viewCourse()!.title}}</h2><button (click)="viewCourse.set(null)" class="btn btn-ghost btn-sm">Close</button></div>
        <div class="grid sm:grid-cols-2 gap-4 text-sm">
          <div><span style="color:var(--text-muted)">Trainer</span><div>{{viewCourse()!.trainer}}</div></div>
          <div><span style="color:var(--text-muted)">Category</span><div>{{viewCourse()!.category}}</div></div>
          <div><span style="color:var(--text-muted)">Students</span><div>{{viewCourse()!.students}}</div></div>
          <div><span style="color:var(--text-muted)">Lessons</span><div>{{viewCourse()!.lessons}}</div></div>
          <div class="sm:col-span-2"><span style="color:var(--text-muted)">Curriculum preview</span><div>{{viewCourse()!.curriculum}}</div></div>
        </div>
        @if(viewCourse()!.status==='Under Review'){<div class="flex gap-3 mt-5"><button (click)="approve(viewCourse()!); viewCourse.set(null)" class="btn btn-primary flex-1">Approve</button><button (click)="reject(viewCourse()!); viewCourse.set(null)" class="btn btn-ghost flex-1">Reject</button></div>}
      </div>
    </div>
  }
  @if(showAddCourse()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.72)">
      <div class="glass-card-elevated p-6 w-full max-w-2xl">
        <div class="flex items-center justify-between mb-5"><h2 class="font-display text-xl font-bold">Add Course</h2><button (click)="showAddCourse.set(false)" class="btn btn-ghost btn-sm">Close</button></div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="form-group mb-0"><label class="form-label">Title</label><input [(ngModel)]="courseDraft.title" class="form-input" placeholder="Course title"/></div>
          <div class="form-group mb-0"><label class="form-label">Trainer</label><input [(ngModel)]="courseDraft.trainer" class="form-input" placeholder="Trainer name"/></div>
          <div class="form-group mb-0"><label class="form-label">Category</label><input [(ngModel)]="courseDraft.category" class="form-input" placeholder="Category"/></div>
          <div class="form-group mb-0"><label class="form-label">Status</label><select [(ngModel)]="courseDraft.status" class="form-input form-select"><option>Draft</option><option>Under Review</option><option>Published</option><option>Rejected</option></select></div>
          <div class="form-group mb-0"><label class="form-label">Lessons</label><input [(ngModel)]="courseDraft.lessons" type="number" min="0" class="form-input"/></div>
          <div class="form-group mb-0"><label class="form-label">Students</label><input [(ngModel)]="courseDraft.students" type="number" min="0" class="form-input"/></div>
          <div class="form-group sm:col-span-2 mb-0"><label class="form-label">Curriculum</label><textarea [(ngModel)]="courseDraft.curriculum" class="form-input w-full" rows="3" placeholder="Short curriculum preview"></textarea></div>
        </div>
        <div class="flex gap-3 mt-5"><button (click)="saveNewCourse()" class="btn btn-primary flex-1" [disabled]="!courseDraft.title.trim()">Save course</button><button (click)="showAddCourse.set(false)" class="btn btn-ghost flex-1">Cancel</button></div>
      </div>
    </div>
  }
</div>`})
export class AdminCoursesComponent implements OnInit {
  private exportService = inject(ExportService);
  private workflow = inject(CourseWorkflowService);
  private api = inject(ApiService);
  search=signal('');
  statusFilter=signal('');
  categoryFilter=signal('');
  viewCourse=signal<any | null>(null);
  showAddCourse=signal(false);
  courses = signal<any[]>(this.loadCourses());
  courseDraft = this.emptyCourseDraft();
  page = signal(1);
  pageSize = 8;
  totalCount = signal(this.courses().length);
  serverTotalPages = signal(Math.max(1, Math.ceil(this.courses().length / this.pageSize)));
  backendMode = signal(false);
  private debounce: any;
  categories = computed(()=>Array.from(new Set(this.courses().map((course)=>course.category))).sort());
  filtered = computed(()=>{
    const rows = this.filteredRows();
    if (this.backendMode()) return rows;
    return rows.slice((this.page() - 1) * this.pageSize, this.page() * this.pageSize);
  });
  ngOnInit(): void { this.updateLocalCourseStats(); this.fetchServerCourses(); }
  totalPages = computed(() => this.backendMode() ? this.serverTotalPages() : Math.max(1, Math.ceil(this.filteredRows().length / this.pageSize)));
  setSearch(value:string){ this.search.set(value); this.page.set(1); this.updateLocalCourseStats(); this.scheduleServerFetch(); }
  setStatus(value:string){ this.statusFilter.set(value); this.page.set(1); this.updateLocalCourseStats(); this.scheduleServerFetch(); }
  setCategory(value:string){ this.categoryFilter.set(value); this.page.set(1); this.updateLocalCourseStats(); this.scheduleServerFetch(); }
  hasFilters(): boolean { return !!(this.search().trim() || this.statusFilter() || this.categoryFilter()); }
  approve(c:any){ this.updateStatus(c, 'Published'); }
  reject(c:any){ this.updateStatus(c, 'Rejected'); }
  clearFilters(){ this.search.set(''); this.statusFilter.set(''); this.categoryFilter.set(''); this.page.set(1); this.updateLocalCourseStats(); this.scheduleServerFetch(); }
  prevPage(){ this.page.set(Math.max(1, this.page() - 1)); this.fetchServerCourses(); }
  nextPage(){ this.page.set(Math.min(this.totalPages(), this.page() + 1)); this.fetchServerCourses(); }
  exportCourses(){ this.exportService.csv('formini-courses.csv', this.filteredRows().map(({gradient, image, ...c})=>c)); }
  startAddCourse(): void {
    this.courseDraft = this.emptyCourseDraft();
    this.showAddCourse.set(true);
  }
  saveNewCourse(): void {
    const course = {
      id: `local-course-${Date.now()}`,
      title: this.courseDraft.title.trim(),
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#0891b2,#00e5ff)',
      trainer: this.courseDraft.trainer.trim() || 'Trainer',
      category: this.courseDraft.category.trim() || 'Uncategorized',
      students: Math.max(0, Number(this.courseDraft.students) || 0),
      rating: '-',
      status: this.courseDraft.status || 'Draft',
      lessons: Math.max(0, Number(this.courseDraft.lessons) || 0),
      curriculum: this.courseDraft.curriculum.trim() || 'Curriculum preview will be added later',
    };
    this.courses.set([course, ...this.courses()]);
    this.persist();
    this.updateLocalCourseStats();
    this.showAddCourse.set(false);
  }
  private emptyCourseDraft() {
    return { title: '', trainer: '', category: '', status: 'Draft', lessons: 0, students: 0, curriculum: '' };
  }
  private scheduleServerFetch(): void {
    clearTimeout(this.debounce);
    this.debounce = setTimeout(() => this.fetchServerCourses(), 250);
  }
  private fetchServerCourses(): void {
    if (!this.canUseBackend()) {
      this.backendMode.set(false);
      return;
    }
    this.api.get<any>('/admin/cours', {
      search: this.search(),
      status: this.toBackendStatus(this.statusFilter()),
      categorie: this.categoryFilter(),
      page: this.page(),
      limit: this.pageSize,
    }).subscribe({
      next: (response) => {
        const rows = response.data?.data || [];
        if (!Array.isArray(rows)) return;
        this.backendMode.set(true);
        this.totalCount.set(response.data.total || rows.length);
        this.serverTotalPages.set(Math.max(1, response.data.totalPages || 1));
        this.courses.set(rows.map((course: any) => ({
          id: course.id,
          title: course.title || course.titre,
          image: course.image || course.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
          trainer: course.instructor || 'Trainer',
          category: course.category || 'Uncategorized',
          students: course.students || course.nombreInscrits || 0,
          rating: course.rating || course.noteGlobale || '-',
          status: this.fromBackendStatus(course.statut),
          lessons: course.lessons || course.nombreLecons || 0,
          curriculum: course.descriptionCourte || course.description || 'No curriculum summary yet',
        })));
      },
      error: () => { this.backendMode.set(false); },
    });
  }
  private canUseBackend(): boolean {
    const token = localStorage.getItem('accessToken') || '';
    return !!token && !token.startsWith('demo-token') && !token.startsWith('local-token') && !token.startsWith('admin-jwt');
  }
  private toBackendStatus(status: string): string {
    return ({ Published:'PUBLIE', 'Under Review':'EN_REVISION', Draft:'BROUILLON', Rejected:'REJETE' } as Record<string,string>)[status] || 'ALL';
  }
  private fromBackendStatus(status: string): string {
    return ({ PUBLIE:'Published', EN_REVISION:'Under Review', BROUILLON:'Draft', REJETE:'Rejected', ARCHIVE:'Archived' } as Record<string,string>)[status] || status || 'Draft';
  }
  private filteredRows(): any[] {
    const search = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    const category = this.categoryFilter();
    return this.courses().filter(c=>
      (!search || c.title.toLowerCase().includes(search) || c.trainer.toLowerCase().includes(search) || c.category.toLowerCase().includes(search)) &&
      (!status || c.status === status) &&
      (!category || c.category === category)
    );
  }
  private updateLocalCourseStats(): void {
    if (this.backendMode()) return;
    this.totalCount.set(this.filteredRows().length);
  }
  private updateStatus(c: any, status: 'Published' | 'Rejected'): void {
    const previous = c.status;
    c.status = status;
    if (c.managed) {
      if (status === 'Published') this.workflow.approve(c.id);
      else this.workflow.reject(c.id);
    }
    this.persist();
    if (!this.canUseBackend() || c.managed) return;
    this.api.patch(`/admin/cours/${c.id}/status`, { statut: status === 'Published' ? 'PUBLIE' : 'REJETE' }).subscribe({
      next: () => this.fetchServerCourses(),
      error: () => {
        c.status = previous;
        this.persist();
      },
    });
  }
  private persist(){ this.courses.set([...this.courses()]); localStorage.setItem('admin_courses', JSON.stringify(this.courses())); }
  private loadCourses(){
    const seed=[
      {id:1,title:'Machine Learning A-Z',image:'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#1e1b4b,#312e81)',trainer:'Karim Mansouri',category:'IA & ML',students:89420,rating:'4.9',status:'Published',lessons:186,curriculum:'Regression, classification, clustering, deployment'},
      {id:2,title:'Advanced NLP with Transformers',image:'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#3b0764,#7e22ce)',trainer:'Karim Mansouri',category:'IA & ML',students:0,rating:'-',status:'Under Review',lessons:52,curriculum:'Tokenization, BERT, fine-tuning, evaluation'},
      {id:3,title:'React Developer 2025',image:'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#0891b2,#00e5ff)',trainer:'Zach Adams',category:'Informatique',students:54000,rating:'4.8',status:'Published',lessons:240,curriculum:'Components, hooks, routing, API integration'},
      {id:4,title:'Zero Day Exploits 2026',image:'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#7c2d12,#c2410c)',trainer:'Sami Khalil',category:'Cybersecurity',students:0,rating:'-',status:'Under Review',lessons:41,curriculum:'Lab setup, vulnerability research, reporting'},
      {id:5,title:'Figma Masterclass',image:'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#14532d,#15803d)',trainer:'Marie Laurent',category:'Design',students:31000,rating:'4.7',status:'Published',lessons:115,curriculum:'Auto layout, components, design systems'},
      {id:6,title:'TypeScript Deep Dive',image:'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',gradient:'linear-gradient(135deg,#1e3a5f,#2563eb)',trainer:'Karim Mansouri',category:'Informatique',students:0,rating:'-',status:'Draft',lessons:45,curriculum:'Advanced types, architecture, testing'},
    ];
    try {
      const stored = JSON.parse(localStorage.getItem('admin_courses') || 'null');
      const base = Array.isArray(stored) ? stored : seed;
      const normalized = base.map((course: any) => {
        const fallback = seed.find((item) => item.id === course.id || item.title === course.title);
        return { ...fallback, ...course, image: course.image || fallback?.image };
      });
      const managed = this.workflow.listAll().map((course) => ({
        id: course.id,
        title: course.title,
        image: course.image,
        gradient: 'linear-gradient(135deg,#0891b2,#00e5ff)',
        trainer: course.trainerName,
        category: course.category,
        students: course.students,
        rating: course.rating,
        status: course.status === 'published' ? 'Published' : course.status === 'review' ? 'Under Review' : course.status === 'rejected' ? 'Rejected' : 'Draft',
        lessons: course.lessons,
        curriculum: course.curriculum,
        managed: true,
      }));
      return [...managed, ...normalized.filter((course: any) => !managed.some((item) => item.id === course.id))];
    } catch { return seed; }
  }
}
