import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({ selector:'app-analytics', standalone:true, imports:[CommonModule,FormsModule], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-2">Analytics </h1><p style="color:var(--text-secondary)">Detailed insights about your courses and students</p></div>
    <div class="flex gap-2 p-1 rounded-xl" style="background:var(--bg-elevated)">
      @for(p of periods;track p.value){
        <button (click)="period.set(p.value)" class="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
          [style]="period()===p.value?'background:var(--accent-violet);color:#fff':'color:var(--text-muted)'">{{p.label}}</button>
      }
    </div>
  </div>

  <!-- KPI stats -->
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    @for(s of currentStats();track s.l){
      <div class="stat-card" [style]="'--stat-line:'+s.g">
        <div class="flex justify-between mb-2"><div><div class="stat-value">{{s.v}}</div><div class="stat-label">{{s.l}}</div></div><span class="text-2xl">{{s.i}}</span></div>
        <div class="stat-change up text-xs">{{s.ch}}</div>
      </div>
    }
  </div>

  <div class="grid lg:grid-cols-2 gap-6 mb-6">
    <!-- Enrollments chart -->
    <div class="glass-card-elevated p-6">
      <div class="flex items-center justify-between mb-5">
        <h2 class="font-display font-bold text-lg"> Enrollments</h2>
        <span class="badge badge-cyan">{{period()}} view</span>
      </div>
      <svg viewBox="0 0 340 180" class="w-full h-44 mb-3">
        <line x1="28" y1="145" x2="324" y2="145" stroke="rgba(255,255,255,.16)"/>
        <line x1="28" y1="25" x2="28" y2="145" stroke="rgba(255,255,255,.16)"/>
        <polyline [attr.points]="enrollLine()" fill="none" stroke="var(--accent-cyan)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        @for(m of currentEnrollData();track m.label){
          <text [attr.x]="pointX($index,currentEnrollData().length)" y="166" fill="var(--text-muted)" font-size="10" text-anchor="middle">{{m.label}}</text>
          <circle [attr.cx]="pointX($index,currentEnrollData().length)" [attr.cy]="pointY(m.count,maxEnroll())" r="4" fill="var(--accent-cyan)"><title>{{m.label}}: {{m.count}} enrollments</title></circle>
        }
      </svg>
      <div class="text-xs" style="color:var(--text-muted)">Total: <strong style="color:var(--text-primary)">{{totalEnroll()}} enrollments</strong> this period</div>
    </div>

    <!-- Revenue chart -->
    <div class="glass-card-elevated p-6">
      <div class="flex items-center justify-between mb-5">
        <h2 class="font-display font-bold text-lg"> Revenue</h2>
        <span class="badge badge-emerald">+{{revenueGrowth()}}%</span>
      </div>
      <svg viewBox="0 0 340 180" class="w-full h-44 mb-3">
        <line x1="28" y1="145" x2="324" y2="145" stroke="rgba(255,255,255,.16)"/>
        <line x1="28" y1="25" x2="28" y2="145" stroke="rgba(255,255,255,.16)"/>
        <polyline [attr.points]="revenueLine()" fill="none" stroke="#34d399" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        @for(m of currentRevenueData();track m.label){
          <text [attr.x]="pointX($index,currentRevenueData().length)" y="166" fill="var(--text-muted)" font-size="10" text-anchor="middle">{{m.label}}</text>
          <circle [attr.cx]="pointX($index,currentRevenueData().length)" [attr.cy]="pointY(m.value,maxRevenue())" r="4" fill="#34d399"><title>{{m.label}}: {{'$' + m.value}}</title></circle>
        }
      </svg>
      <div class="text-xs" style="color:var(--text-muted)">Total: <strong style="color:#34d399">{{'$' + (totalRevenue())}}</strong> this period</div>
    </div>
  </div>

  <div class="grid lg:grid-cols-3 gap-6 mb-6">
    <!-- Course performance -->
    <div class="glass-card-elevated p-6 lg:col-span-2">
      <h2 class="font-display font-bold text-lg mb-5"> Course Performance</h2>
      <div class="space-y-4">
        @for(c of coursePerf;track c.name){
          <div>
            <div class="flex justify-between text-sm mb-1.5">
              <span style="color:var(--text-secondary)">{{c.name}}</span>
              <div class="flex gap-4 text-xs">
                <span>{{c.students}} students</span>
                <span> {{c.rating}}</span>
                <span class="font-semibold" style="color:var(--text-primary)">{{c.completion}}% avg</span>
              </div>
            </div>
            <div class="h-2 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
              <div class="h-full rounded-full transition-all duration-700" [style.background]="c.color" [style.width]="c.completion+'%'"></div>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- Student countries -->
    <div class="glass-card-elevated p-6">
      <h2 class="font-display font-bold text-lg mb-5"> Student Locations</h2>
      <div class="space-y-3">
        @for(c of countries;track c.name){
          <div class="flex items-center gap-3">
            <span class="text-xl w-8">{{c.flag}}</span>
            <div class="flex-1">
              <div class="flex justify-between text-sm mb-1"><span style="color:var(--text-secondary)">{{c.name}}</span><span class="font-semibold">{{c.pct}}%</span></div>
              <div class="h-1.5 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
                <div class="h-full rounded-full" style="background:linear-gradient(90deg,var(--accent-violet),var(--accent-cyan))" [style.width]="c.pct+'%'"></div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  </div>

  <div class="grid lg:grid-cols-3 gap-6">
    <!-- Quiz results -->
    <div class="glass-card-elevated p-6">
      <h2 class="font-display font-bold text-lg mb-5"> Quiz Results</h2>
      <div class="text-center mb-6">
        <div class="inline-block relative w-32 h-32">
          <div class="w-full h-full rounded-full" style="background:conic-gradient(#10b981 278deg,rgba(255,255,255,0.06) 0)">
            <div class="absolute inset-3 rounded-full flex items-center justify-center" style="background:var(--bg-surface)">
              <div class="font-display text-2xl font-black" style="color:#34d399">77%</div>
            </div>
          </div>
        </div>
        <div class="text-sm mt-2" style="color:var(--text-muted)">Average pass rate</div>
      </div>
      <div class="space-y-2">
        @for(q of quizStats;track q.label){
          <div class="flex items-center justify-between text-sm py-1.5 border-b" style="border-color:var(--border-subtle)">
            <span style="color:var(--text-secondary)">{{q.label}}</span>
            <span class="font-semibold" style="color:var(--text-primary)">{{q.value}}</span>
          </div>
        }
      </div>
    </div>

    <!-- Rating breakdown -->
    <div class="glass-card-elevated p-6">
      <h2 class="font-display font-bold text-lg mb-5"> Rating Breakdown</h2>
      <div class="text-center mb-4">
        <div class="font-display text-5xl font-black" style="color:#fbbf24">4.9</div>
        <div class="text-xl mb-1" style="color:#fbbf24"></div>
        <div class="text-xs" style="color:var(--text-muted)">Overall rating</div>
      </div>
      <div class="space-y-2">
        @for(r of ratings;track r.stars){
          <div class="flex items-center gap-2 text-xs">
            <span class="w-6 text-right" style="color:var(--text-muted)">{{r.stars}}</span>
            <div class="flex-1 h-2 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
              <div class="h-full rounded-full" style="background:#fbbf24" [style.width]="r.pct+'%'"></div>
            </div>
            <span class="w-8" style="color:var(--text-muted)">{{r.pct}}%</span>
          </div>
        }
      </div>
    </div>

    <!-- Completion funnel -->
    <div class="glass-card-elevated p-6">
      <h2 class="font-display font-bold text-lg mb-5"> Completion Funnel</h2>
      <div class="space-y-3">
        @for(f of funnel;track f.label){
          <div>
            <div class="flex justify-between text-sm mb-1">
              <span style="color:var(--text-secondary)">{{f.label}}</span>
              <span class="font-semibold" style="color:var(--text-primary)">{{f.count}}</span>
            </div>
            <div class="h-3 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
              <div class="h-full rounded-full" [style.background]="f.color" [style.width]="(f.count/funnel[0].count*100)+'%'"></div>
            </div>
          </div>
        }
      </div>
    </div>
  </div>
</div>`
})
export class AnalyticsComponent {
  period = signal('monthly');
  periods = [{value:'daily',label:'Daily'},{value:'weekly',label:'Weekly'},{value:'monthly',label:'Monthly'},{value:'yearly',label:'Yearly'}];

  private allData: Record<string,{enrolls:any[],revenue:any[],stats:any[]}> = {
    daily: {
      enrolls:[{label:'Mon',count:12,cur:false},{label:'Tue',count:18,cur:false},{label:'Wed',count:25,cur:false},{label:'Thu',count:20,cur:false},{label:'Fri',count:30,cur:false},{label:'Sat',count:22,cur:false},{label:'Sun',count:35,cur:true}],
      revenue:[{label:'Mon',value:480,cur:false},{label:'Tue',value:720,cur:false},{label:'Wed',value:1000,cur:false},{label:'Thu',value:800,cur:false},{label:'Fri',value:1200,cur:false},{label:'Sat',value:880,cur:false},{label:'Sun',value:1400,cur:true}],
      stats:[{v:'162',l:'New students',i:'',ch:' +23 today',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},{v:'$6,480',l:'Revenue',i:'',ch:' +$960',g:'linear-gradient(90deg,#10b981,#059669)'},{v:'78%',l:'Completion',i:'',ch:' +3%',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'},{v:'4.9',l:'Avg rating',i:'',ch:"Stable",g:'linear-gradient(90deg,#f59e0b,#d97706)'}]
    },
    weekly: {
      enrolls:[{label:'W1',count:88,cur:false},{label:'W2',count:102,cur:false},{label:'W3',count:120,cur:false},{label:'W4',count:145,cur:true}],
      revenue:[{label:'W1',value:3520,cur:false},{label:'W2',value:4080,cur:false},{label:'W3',value:4800,cur:false},{label:'W4',value:5800,cur:true}],
      stats:[{v:'455',l:'New students',i:'',ch:' +145 this wk',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},{v:'$18,200',l:'Revenue',i:'',ch:' +21%',g:'linear-gradient(90deg,#10b981,#059669)'},{v:'75%',l:'Completion',i:'',ch:' +2%',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'},{v:'4.9',l:'Avg rating',i:'',ch:"Stable",g:'linear-gradient(90deg,#f59e0b,#d97706)'}]
    },
    monthly: {
      enrolls:[{label:'Dec',count:180,cur:false},{label:'Jan',count:220,cur:false},{label:'Feb',count:280,cur:false},{label:'Mar',count:340,cur:false},{label:'Apr',count:410,cur:false},{label:'May',count:500,cur:true}],
      revenue:[{label:'Dec',value:5200,cur:false},{label:'Jan',value:5800,cur:false},{label:'Feb',value:6800,cur:false},{label:'Mar',value:7200,cur:false},{label:'Apr',value:7600,cur:false},{label:'May',value:8240,cur:true}],
      stats:[{v:'2,840',l:'Total students',i:'',ch:' +142 this month',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},{v:'$8,240',l:'Revenue',i:'',ch:' +$1,240',g:'linear-gradient(90deg,#10b981,#059669)'},{v:'77%',l:'Completion',i:'',ch:' +5%',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'},{v:'4.9',l:'Avg rating',i:'',ch:' +0.1',g:'linear-gradient(90deg,#f59e0b,#d97706)'}]
    },
    yearly: {
      enrolls:[{label:'2022',count:1200,cur:false},{label:'2023',count:1800,cur:false},{label:'2024',count:2400,cur:false},{label:'2025',count:2840,cur:true}],
      revenue:[{label:'2022',value:28000,cur:false},{label:'2023',value:52000,cur:false},{label:'2024',value:78000,cur:false},{label:'2025',value:98880,cur:true}],
      stats:[{v:'2,840',l:'Total students',i:'',ch:' +18% YoY',g:'linear-gradient(90deg,#00e5ff,#0891b2)'},{v:'$98,880',l:'Annual revenue',i:'',ch:' +27% YoY',g:'linear-gradient(90deg,#10b981,#059669)'},{v:'77%',l:'Completion',i:'',ch:' +8% YoY',g:'linear-gradient(90deg,#7c3aed,#5b21b6)'},{v:'4.9',l:'Avg rating',i:'',ch:"Best ever!",g:'linear-gradient(90deg,#f59e0b,#d97706)'}]
    }
  };

  currentEnrollData = computed(()=>this.allData[this.period()].enrolls);
  currentRevenueData = computed(()=>this.allData[this.period()].revenue);
  currentStats = computed(()=>this.allData[this.period()].stats);
  maxEnroll = computed(()=>Math.max(...this.currentEnrollData().map(m=>m.count)));
  maxRevenue = computed(()=>Math.max(...this.currentRevenueData().map(m=>m.value)));
  totalEnroll = computed(()=>this.currentEnrollData().reduce((a,m)=>a+m.count,0));
  totalRevenue = computed(()=>this.currentRevenueData().reduce((a,m)=>a+m.value,0).toLocaleString());
  revenueGrowth = computed(()=>{const d=this.currentRevenueData();return d.length>=2?Math.round((d[d.length-1].value-d[d.length-2].value)/d[d.length-2].value*100):0;});
  enrollLine = computed(()=>this.lineFor(this.currentEnrollData().map(m=>m.count)));
  revenueLine = computed(()=>this.lineFor(this.currentRevenueData().map(m=>m.value)));
  pointX(i:number,total:number){ return 28 + (total <= 1 ? 0 : i/(total-1)*296); }
  pointY(value:number,max:number){ return 145 - (value/Math.max(max,1)*110); }
  private lineFor(values:number[]){ const max=Math.max(...values); return values.map((v,i)=>`${this.pointX(i,values.length)},${this.pointY(v,max)}`).join(' '); }

  coursePerf=[
    {name:'Machine Learning A-Z',students:1240,rating:'4.9',completion:78,color:'linear-gradient(90deg,#7c3aed,#00e5ff)'},
    {name:'The Complete React Developer',students:840,rating:'4.8',completion:82,color:'linear-gradient(90deg,#0891b2,#00e5ff)'},
    {name:'Figma Masterclass',students:480,rating:'4.7',completion:91,color:'linear-gradient(90deg,#15803d,#4ade80)'},
    {name:'NestJS Advanced Backend',students:280,rating:'4.9',completion:68,color:'linear-gradient(90deg,#7e22ce,#a855f7)'},
  ];
  countries=[
    {flag:'',name:'Tunisia',pct:42},{flag:'',name:'France',pct:18},{flag:'',name:'Algeria',pct:14},
    {flag:'',name:'Morocco',pct:12},{flag:'',name:'Saudi Arabia',pct:8},{flag:'',name:'Other',pct:6},
  ];
  quizStats=[
    {label:'Total attempts',value:'4,240'},{label:'Pass rate',value:'77%'},
    {label:'Avg score',value:'82/100'},{label:'Perfect scores',value:'312'},
  ];
  ratings=[
    {stars:5,pct:78},{stars:4,pct:15},{stars:3,pct:5},{stars:2,pct:1},{stars:1,pct:1}
  ];
  funnel=[
    {label:'Enrolled',count:2840,color:'linear-gradient(90deg,var(--accent-cyan),#0891b2)'},
    {label:'Started course',count:2100,color:'linear-gradient(90deg,var(--accent-violet),#5b21b6)'},
    {label:'50% complete',count:1400,color:'linear-gradient(90deg,#f59e0b,#d97706)'},
    {label:'Completed',count:940,color:'linear-gradient(90deg,#10b981,#059669)'},
    {label:'Certified',count:720,color:'linear-gradient(90deg,#fbbf24,#f59e0b)'},
  ];
}
