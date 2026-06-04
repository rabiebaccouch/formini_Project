import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PdfService } from '../../../core/services/pdf.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';

@Component({ selector:'app-admin-reports', standalone:true, imports:[CommonModule,FormsModule,IconComponent,CountUpDirective], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">Reports & Analytics</h1><p class="text-[var(--text-secondary)]">Platform-wide performance metrics</p></div>
    <div class="flex gap-3"><select [(ngModel)]="period" class="form-input form-select py-2 text-sm"><option value="30d">Last 30 days</option><option value="6m">Last 6 months</option><option value="1y">Last year</option></select><button (click)="exportPdf()" class="btn btn-primary btn-sm">Export PDF</button></div>
  </div>
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    @for(s of current().kpis;track s.l){<div class="stat-card" [style]="'--stat-line:'+s.g"><div class="stat-value text-2xl" [appCountUp]="s.value" [countPrefix]="s.prefix || ''" [countSuffix]="s.suffix || ''" [countDecimals]="s.decimals || 0">{{s.v}}</div><div class="stat-label">{{s.l}}</div><div class="stat-change up mt-1 text-xs">{{s.ch}}</div></div>}
  </div>
  <div class="grid lg:grid-cols-3 gap-6 mb-6">
    <div class="glass-card-elevated p-6 lg:col-span-1"><h2 class="font-display font-bold text-lg mb-5">Revenue Curve</h2><svg viewBox="0 0 320 140" class="w-full h-36"><line x1="10" y1="120" x2="310" y2="120" stroke="rgba(255,255,255,.16)"/><line x1="10" y1="20" x2="10" y2="120" stroke="rgba(255,255,255,.16)"/><polyline [attr.points]="revenuePoints()" fill="none" stroke="var(--accent-cyan)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(10,0)"/></svg><div class="text-xs text-[var(--text-muted)] mt-3">Period total: {{current().revenueTotal}}</div></div>
    <div class="glass-card-elevated p-6 lg:col-span-1"><h2 class="font-display font-bold text-lg mb-5">User Growth Curve</h2><svg viewBox="0 0 320 140" class="w-full h-36"><line x1="10" y1="120" x2="310" y2="120" stroke="rgba(255,255,255,.16)"/><line x1="10" y1="20" x2="10" y2="120" stroke="rgba(255,255,255,.16)"/><polyline [attr.points]="userPoints()" fill="none" stroke="var(--accent-emerald)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(10,0)"/></svg><div class="text-xs text-[var(--text-muted)] mt-3">New users: {{current().usersTotal}}</div></div>
    <div class="glass-card-elevated p-6 lg:col-span-1"><h2 class="font-display font-bold text-lg mb-5">Enrollment Curve</h2><svg viewBox="0 0 320 140" class="w-full h-36"><line x1="10" y1="120" x2="310" y2="120" stroke="rgba(255,255,255,.16)"/><line x1="10" y1="20" x2="10" y2="120" stroke="rgba(255,255,255,.16)"/><polyline [attr.points]="enrollmentPoints()" fill="none" stroke="var(--accent-violet)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(10,0)"/></svg><div class="text-xs text-[var(--text-muted)] mt-3">Enrollments: {{current().enrollTotal}}</div></div>
  </div>
  <div class="grid lg:grid-cols-3 gap-6">
    <div class="glass-card-elevated p-6"><h2 class="font-display font-bold text-lg mb-5">Top Trainers</h2><div class="space-y-3">@for(t of topTrainers;track t.name){<button (click)="drillDown.set(t)" class="w-full flex items-center gap-3 text-left p-2 rounded-lg" style="background:var(--bg-glass)"><span class="font-bold w-5">{{$index+1}}</span><div class="flex-1"><div class="text-sm font-semibold">{{t.name}}</div><div class="text-xs text-[var(--text-muted)]">{{t.students}} students</div></div><span class="text-sm font-bold text-[#34d399]">{{ t.rev }}</span></button>}</div></div>
    <div class="glass-card-elevated p-6"><h2 class="font-display font-bold text-lg mb-5">Top Courses</h2><div class="space-y-3">@for(c of topCourses;track c.title){<button (click)="drillDown.set(c)" class="w-full flex items-center gap-3 text-left p-2 rounded-lg" style="background:var(--bg-glass)"><img [src]="c.image" [alt]="c.title" class="w-10 h-8 rounded-lg object-cover"/><div class="flex-1"><div class="text-sm font-semibold">{{c.title}}</div><div class="text-xs text-[var(--text-muted)]">{{c.students.toLocaleString()}} students</div></div><span class="text-[#fbbf24] text-xs font-semibold flex items-center gap-1"><app-icon name="star" [size]="13"></app-icon>{{c.rating}}</span></button>}</div></div>
    <div class="glass-card-elevated p-6"><h2 class="font-display font-bold text-lg mb-5">Certificates Issued</h2><div class="text-center mb-5"><div class="font-display text-4xl font-black text-[var(--accent-violet)]" [appCountUp]="certCount()">{{current().certs}}</div><div class="text-sm text-[var(--text-muted)] mt-1">Total certificates</div></div></div>
  </div>
  @if(drillDown()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.72)"><div class="glass-card-elevated p-6 w-full max-w-md"><div class="flex justify-between mb-4"><h2 class="font-display text-xl font-bold">{{drillDown().name || drillDown().title}}</h2><button (click)="drillDown.set(null)" class="btn btn-ghost btn-sm">Close</button></div><p class="text-sm" style="color:var(--text-secondary)">Detailed drill-down is available locally for this report period. Revenue, enrollments, ratings, and certificate counts are included in the exported PDF.</p></div></div>
  }
</div>`})
export class AdminReportsComponent {
  private pdf = inject(PdfService);
  period = signal<'30d'|'6m'|'1y'>('6m');
  drillDown = signal<any | null>(null);
  data = {
    '30d': { kpis:[{v:'$18,750',value:18750,prefix:'$',l:'Revenue',ch:'+9%',g:'linear-gradient(90deg,#10b981,#059669)'},{v:'842',value:842,l:'New users',ch:'+5%',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},{v:'610',value:610,l:'Certificates',ch:'+8%',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'},{v:'4.8',value:4.8,decimals:1,l:'Rating',ch:'stable',g:'linear-gradient(90deg,#f59e0b,#d97706)'}], revenue:[12,16,14,18,21,24], users:[90,120,140,160,150,182], enroll:[180,220,260,240,280,320], revenueTotal:'$18,750', usersTotal:'842', enrollTotal:'1,500', certs:'610' },
    '6m': { kpis:[{v:'$124,750',value:124750,prefix:'$',l:'Revenue',ch:'+17%',g:'linear-gradient(90deg,#10b981,#059669)'},{v:'2,140',value:2140,l:'New users',ch:'+8%',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},{v:'1,840',value:1840,l:'Certificates',ch:'+12%',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'},{v:'4.8',value:4.8,decimals:1,l:'Rating',ch:'+0.1',g:'linear-gradient(90deg,#f59e0b,#d97706)'}], revenue:[89,95,104,108,118,125], users:[182,194,208,220,231,248], enroll:[320,390,420,510,620,700], revenueTotal:'$712,400', usersTotal:'2,140', enrollTotal:'2,960', certs:'1,840' },
    '1y': { kpis:[{v:'$712,400',value:712400,prefix:'$',l:'Revenue',ch:'+28%',g:'linear-gradient(90deg,#10b981,#059669)'},{v:'8,960',value:8960,l:'New users',ch:'+22%',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},{v:'8,420',value:8420,l:'Certificates',ch:'+25%',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'},{v:'4.8',value:4.8,decimals:1,l:'Rating',ch:'+0.2',g:'linear-gradient(90deg,#f59e0b,#d97706)'}], revenue:[40,48,52,61,70,76,82,90,103,115,120,136], users:[90,110,128,135,150,166,182,190,210,228,238,260], enroll:[250,280,320,360,390,430,470,510,550,610,680,740], revenueTotal:'$712,400', usersTotal:'8,960', enrollTotal:'5,590', certs:'8,420' },
  };
  current = computed(()=>this.data[this.period()]);
  topTrainers=[{name:'Karim Mansouri',students:2840,rev:'$8,240'},{name:'Marie Laurent',students:1200,rev:'$3,100'},{name:'Zach Adams',students:980,rev:'$2,800'}];
  topCourses=[
    {image:'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=900&q=80',title:'Machine Learning A-Z',students:89420,rating:'4.9'},
    {image:'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80',title:'React Developer 2025',students:54000,rating:'4.8'},
    {image:'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',title:'Ethical Hacking',students:42000,rating:'4.9'}
  ];
  revenuePoints(){ return this.points(this.current().revenue); }
  userPoints(){ return this.points(this.current().users); }
  enrollmentPoints(){ return this.points(this.current().enroll); }
  certCount(): number { return Number(this.current().certs.replace(/,/g, '')) || 0; }
  exportPdf(){ const c=this.current(); this.pdf.download('Formini Platform Report', [`Period: ${this.period()}`, `Revenue: ${c.revenueTotal}`, `Users: ${c.usersTotal}`, `Enrollments: ${c.enrollTotal}`, `Certificates: ${c.certs}`], `formini-report-${this.period()}.pdf`); }
  private points(values:number[]){ const max=Math.max(...values); return values.map((v,i)=>`${(i/(values.length-1))*300},${120-(v/max)*100}`).join(' '); }
}
