import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({ selector:'app-admin-categories', standalone:true, imports:[CommonModule,FormsModule,IconComponent], template:`
<div class="p-6 lg:p-8 max-w-4xl mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">Categories</h1><p class="text-[var(--text-secondary)]">Manage course categories and disciplines</p></div>
    <div class="flex gap-3 flex-wrap">
      <input [ngModel]="search" (ngModelChange)="setSearch($event)" (keyup.enter)="resetAndLoad()" class="form-input py-2 text-sm w-48" placeholder="Search categories"/>
      <button (click)="resetAndLoad()" class="btn btn-ghost btn-sm"><app-icon name="search" [size]="14"></app-icon>Search</button>
      <button (click)="startAdd()" class="btn btn-primary"><app-icon name="plus" [size]="16"></app-icon>Add Category</button>
    </div>
  </div>
  @if(editing()){
    <div class="glass-card-elevated p-6 mb-6">
      <h2 class="font-display font-bold text-lg mb-4">{{editing()!.slug ? 'Edit Category' : 'Add New Category'}}</h2>
      <div class="grid sm:grid-cols-2 gap-4 mb-4">
        <div class="form-group mb-0"><label class="form-label">Name</label><input [(ngModel)]="editing()!.name" (input)="syncSlug()" class="form-input"/></div>
        <div class="form-group mb-0"><label class="form-label">Slug</label><input [(ngModel)]="editing()!.slug" class="form-input"/></div>
        <div class="form-group mb-0"><label class="form-label">Icon</label><select [(ngModel)]="editing()!.icon" class="form-input form-select">@for(icon of iconOptions; track icon){<option [value]="icon">{{icon}}</option>}</select></div>
        <div class="form-group mb-0"><label class="form-label">Description</label><input [(ngModel)]="editing()!.desc" class="form-input"/></div>
      </div>
      <div class="flex gap-3"><button (click)="saveCategory()" class="btn btn-primary btn-sm">Save</button><button (click)="editing.set(null)" class="btn btn-ghost btn-sm">Cancel</button></div>
    </div>
  }
  <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
    @for(c of categories();track c.slug){
      <div class="glass-card-elevated p-5 hover:-translate-y-0.5 transition-all">
        <div class="flex items-center gap-3 mb-3">
          <span class="w-12 h-12 rounded-xl flex items-center justify-center text-[var(--accent-cyan)]" style="background:rgba(0,229,255,0.1)"><app-icon [name]="c.icon" [size]="24"></app-icon></span>
          <div class="flex-1 min-w-0"><div class="font-display font-bold text-[var(--text-primary)]">{{c.name}}</div><div class="text-xs text-[var(--text-muted)]">/{{c.slug}}</div></div>
          <div class="flex gap-1">
            <button (click)="startEdit(c)" class="w-8 h-8 flex items-center justify-center bg-[var(--bg-glass)] rounded-lg text-xs" title="Edit"><app-icon name="settings" [size]="14"></app-icon></button>
            <button (click)="deleteCategory(c)" class="w-8 h-8 flex items-center justify-center bg-[rgba(244,63,94,0.1)] rounded-lg text-xs text-[#fb7185]" title="Delete"><app-icon name="x" [size]="14"></app-icon></button>
          </div>
        </div>
        <div class="text-xs text-[var(--text-muted)] mb-3">{{c.desc}}</div>
        <div class="flex items-center justify-between text-xs"><span class="text-[var(--text-secondary)]">{{c.courses}} courses</span><span class="badge badge-emerald">Active</span></div>
      </div>
    }
  </div>
  <div class="flex items-center justify-between mt-6">
    <span class="text-xs text-[var(--text-muted)]">Page {{page()}} of {{totalPages()}} - {{totalCount()}} categories</span>
    <div class="flex gap-2"><button (click)="prevPage()" class="btn btn-ghost btn-sm" [disabled]="page()===1">Prev</button><button (click)="nextPage()" class="btn btn-ghost btn-sm" [disabled]="page()===totalPages()">Next</button></div>
  </div>
</div>`})
export class AdminCategoriesComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  categories = signal<any[]>(this.loadCategories());
  editing = signal<any | null>(null);
  page = signal(1);
  totalPages = signal(1);
  totalCount = signal(0);
  search = '';
  pageSize = 9;
  iconOptions = ['book','code','brain','database','shield','cloud','globe','palette','credit-card','building','wrench','bolt','calculator','atom','briefcase','megaphone','certificate','message'];
  private originalSlug = '';
  private readonly hiddenCategoriesKey = 'admin_categories_hidden';
  ngOnInit(): void {
    this.totalCount.set(this.categories().length);
    this.totalPages.set(Math.max(1, Math.ceil(this.categories().length / this.pageSize)));
    this.loadServerCategories();
  }

  startAdd(){ this.originalSlug=''; this.editing.set({name:'',slug:'',icon:'book',desc:'',courses:0}); }
  startEdit(c:any){ this.originalSlug=c.slug; this.editing.set({...c}); }
  syncSlug(){ const c=this.editing(); if(c && !this.originalSlug) c.slug=this.slugify(c.name); }
  saveCategory(){
    const c=this.editing(); if(!c?.name) return;
    const category = {...c, slug:c.slug || this.slugify(c.name)};
    this.unhideCategory(category.slug);
    const list=this.loadCategories().filter(x=>x.slug!==this.originalSlug && x.slug!==category.slug);
    const nextRows = [...list, category].sort((a,b)=>a.name.localeCompare(b.name));
    this.persistRows(nextRows);
    this.applyLocalPage(nextRows);
    this.editing.set(null);
    if (!this.canUseBackend()) {
      this.toast.info('Saved locally', 'Use a real admin session to save this category to the database.');
      return;
    }
    this.api.post<any>('/admin/categories', this.toApiCategory(category)).subscribe({
      next: (response) => {
        const saved = this.fromApiCategory(response.data);
        const savedRows = [...this.loadCategories().filter((item) => item.slug !== category.slug && item.slug !== saved.slug), saved].sort((a,b)=>a.name.localeCompare(b.name));
        this.persistRows(savedRows);
        this.loadServerCategories();
        this.toast.success('Category saved', 'The category was saved to the database.');
      },
      error: () => this.toast.warning('Saved locally', 'Database save failed, but the category remains available locally.'),
    });
  }
  deleteCategory(c:any){
    if(!confirm(`Delete category "${c.name}"?`)) return;
    const previous = this.loadCategories();
    const nextRows = previous.filter(x=>x.slug!==c.slug);
    this.hideCategory(c.slug);
    this.persistRows(nextRows);
    this.applyLocalPage(nextRows);
    if (!this.canUseBackend()) {
      this.toast.info('Deleted locally', 'Use a real admin session to delete it from the database.');
      return;
    }
    this.api.delete(`/admin/categories/${encodeURIComponent(c.id || c.slug)}`).subscribe({
      next: () => {
        this.toast.success('Category deleted', 'The category was hidden from the database.');
        this.loadServerCategories();
      },
      error: () => {
        this.toast.warning('Deleted locally', 'The backend did not confirm deletion, but the category is hidden for this admin session.');
      },
    });
  }
  setSearch(value: string): void {
    this.search = value;
    this.page.set(1);
    this.loadServerCategories();
  }
  resetAndLoad(): void { this.page.set(1); this.loadServerCategories(); }
  prevPage(): void { this.page.set(Math.max(1, this.page() - 1)); this.loadServerCategories(); }
  nextPage(): void { this.page.set(Math.min(this.totalPages(), this.page() + 1)); this.loadServerCategories(); }
  private slugify(value:string){ return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }
  private persistRows(rows: any[]): void { localStorage.setItem('admin_categories', JSON.stringify(rows)); }
  private canUseBackend(): boolean {
    const token = localStorage.getItem('accessToken') || '';
    return !!token && !token.startsWith('demo-token') && !token.startsWith('local-token') && !token.startsWith('admin-jwt');
  }
  private fromApiCategory(item:any){
    return {
      id: item.id,
      name: item.nom || item.name,
      slug: item.slug,
      icon: item.icone || item.icon || 'book',
      desc: item.description || item.desc || '',
      color: item.couleur || item.color || '#7c3aed',
      courses: item.cours?.length || item.courses || 0,
    };
  }
  private toApiCategory(item:any){
    return {
      id: item.id,
      nom: item.name,
      slug: item.slug,
      icone: item.icon,
      description: item.desc,
      couleur: item.color || '#7c3aed',
    };
  }
  private loadServerCategories(): void {
    if (!this.canUseBackend()) {
      this.applyLocalPage(this.loadCategories());
      return;
    }
    this.api.get<any>('/admin/categories', { page: this.page(), limit: this.pageSize, search: this.search }).subscribe({
      next: (response) => {
        const result = response.data;
        this.categories.set((result.data || []).map((item:any) => this.fromApiCategory(item)));
        this.totalCount.set(result.total || 0);
        this.totalPages.set(Math.max(1, result.totalPages || 1));
      },
      error: () => {
        const rows = this.filterRows(this.loadCategories());
        this.totalCount.set(rows.length);
        this.totalPages.set(Math.max(1, Math.ceil(rows.length / this.pageSize)));
        this.categories.set(rows.slice((this.page() - 1) * this.pageSize, this.page() * this.pageSize));
      },
    });
  }
  private filterRows(rows: any[]): any[] {
    const term = this.search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((category) => `${category.name} ${category.slug} ${category.desc}`.toLowerCase().includes(term));
  }
  private applyLocalPage(rows: any[]): void {
    const filtered = this.filterRows(rows);
    this.totalCount.set(filtered.length);
    this.totalPages.set(Math.max(1, Math.ceil(filtered.length / this.pageSize)));
    const safePage = Math.min(this.page(), this.totalPages());
    this.page.set(safePage);
    this.categories.set(filtered.slice((safePage - 1) * this.pageSize, safePage * this.pageSize));
  }
  private hiddenCategories(): string[] {
    try {
      const hidden = JSON.parse(localStorage.getItem(this.hiddenCategoriesKey) || '[]');
      return Array.isArray(hidden) ? hidden : [];
    } catch {
      return [];
    }
  }
  private hideCategory(slug: string): void {
    const hidden = new Set(this.hiddenCategories());
    hidden.add(slug);
    localStorage.setItem(this.hiddenCategoriesKey, JSON.stringify([...hidden]));
  }
  private unhideCategory(slug: string): void {
    const hidden = this.hiddenCategories().filter((item) => item !== slug);
    localStorage.setItem(this.hiddenCategoriesKey, JSON.stringify(hidden));
  }
  private loadCategories(){
    const seed=[
      {name:'Informatique',slug:'informatique',icon:'code',desc:'Web, mobile, backend development',courses:248},
      {name:'IA & ML',slug:'ia-ml',icon:'brain',desc:'Machine Learning, Deep Learning, NLP',courses:88},
      {name:'Data Science',slug:'data-science',icon:'database',desc:'Data analysis, visualization',courses:98},
      {name:'Cybersecurity',slug:'cybersecurite',icon:'shield',desc:'Ethical hacking, network security',courses:54},
      {name:'Design',slug:'design',icon:'palette',desc:'UI/UX, Figma, graphic design',courses:112},
      {name:'Business',slug:'business',icon:'certificate',desc:'Management, leadership, strategy',courses:65},
      {name:'Cloud & DevOps',slug:'cloud-devops',icon:'cloud',desc:'AWS, Docker, Kubernetes, CI/CD',courses:76},
      {name:'Networks & Telecoms',slug:'reseaux',icon:'globe',desc:'Networking, routing, telecom systems',courses:41},
      {name:'Commerce',slug:'commerce',icon:'credit-card',desc:'Sales, ecommerce, retail operations',courses:37},
      {name:'Civil Engineering',slug:'genie-civil',icon:'building',desc:'Structures, materials, construction',courses:52},
      {name:'Mechanical Engineering',slug:'genie-mecanique',icon:'wrench',desc:'CAD, mechanics, manufacturing',courses:44},
      {name:'Electrical Engineering',slug:'genie-electrique',icon:'bolt',desc:'Circuits, power systems, automation',courses:49},
      {name:'Energy Engineering',slug:'energetique',icon:'atom',desc:'Renewables, efficiency, thermal systems',courses:33},
      {name:'Mathematics',slug:'mathematiques',icon:'calculator',desc:'Calculus, algebra, probability',courses:68},
      {name:'Physics',slug:'physique',icon:'atom',desc:'Mechanics, waves, electricity, optics',courses:45},
      {name:'Marketing',slug:'marketing',icon:'megaphone',desc:'Campaigns, funnels, growth analytics',courses:84},
      {name:'Architecture',slug:'architecture',icon:'building',desc:'Planning, rendering, architectural design',courses:31},
      {name:'Languages',slug:'langues',icon:'message',desc:'Communication, professional languages',courses:72},
    ];
    try {
      const stored = JSON.parse(localStorage.getItem('admin_categories') || 'null');
      if (!Array.isArray(stored)) return seed;
      const map = new Map<string, any>();
      seed.forEach((category) => map.set(category.slug, category));
      stored.forEach((category: any) => map.set(category.slug, { ...map.get(category.slug), ...category }));
      const hidden = new Set(this.hiddenCategories());
      return [...map.values()].filter((category) => !hidden.has(category.slug)).sort((a,b)=>a.name.localeCompare(b.name));
    } catch {
      const hidden = new Set(this.hiddenCategories());
      return seed.filter((category) => !hidden.has(category.slug));
    }
  }
}
