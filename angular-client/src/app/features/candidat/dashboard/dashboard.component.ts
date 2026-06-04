import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { CourseCatalogService } from '../../../core/services/course-catalog.service';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';

@Component({ selector:'app-candidat-dashboard', standalone:true, imports:[RouterLink,CommonModule,CountUpDirective], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-start justify-between flex-wrap gap-4 mb-8">
    <div>
      <h1 class="font-display text-3xl font-bold mb-1">Welcome back, {{firstName()}}</h1>
      <p style="color:var(--text-secondary)">Your learning space is ready when you are.</p>
    </div>
    <a routerLink="/catalogue" class="btn btn-cyan">Explore Courses</a>
  </div>

  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    @for(s of stats();track s.l){
      <div class="stat-card" [style]="'--stat-line:'+s.g">
        <div class="flex justify-between mb-2"><div><div class="stat-value" [appCountUp]="s.value" [countSuffix]="s.suffix || ''">{{s.v}}</div><div class="stat-label">{{s.l}}</div></div><span class="text-2xl">{{s.i}}</span></div>
        @if(s.ch){<div class="stat-change up text-xs">{{s.ch}}</div>}
      </div>
    }
  </div>

  <div class="grid lg:grid-cols-[1fr_320px] gap-6">
    <div class="space-y-6">
      <div class="glass-card-elevated p-6">
        <div class="flex items-center justify-between mb-5"><h2 class="font-display text-lg font-bold">Continue Learning</h2><a routerLink="/candidat/mes-cours" class="text-sm no-underline" style="color:var(--accent-cyan)">View all</a></div>
        @if(courses().length){
          <div class="space-y-4">
            @for(c of courses();track c.slug){
              <div class="flex items-center gap-4 p-4 rounded-xl border transition-all" style="background:var(--bg-glass);border-color:var(--border-subtle)">
                <img [src]="c.image" [alt]="c.title" class="w-16 h-12 rounded-lg object-cover flex-shrink-0"/>
                <div class="flex-1 min-w-0">
                  <div class="font-semibold text-sm truncate" style="color:var(--text-primary)">{{c.title}}</div>
                  <div class="text-xs mb-2" style="color:var(--text-muted)">{{c.instructor}} / Lesson {{c.lesson}}/{{c.lessons}}</div>
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-1.5 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
                      <div class="h-full rounded-full" [style.background]="c.gradient" [style.width]="c.progress+'%'"></div>
                    </div>
                    <span class="text-xs" style="color:var(--text-muted)">{{c.progress}}%</span>
                  </div>
                </div>
                <a [routerLink]="['/candidat/lecon', c.slug]" class="btn btn-primary btn-sm flex-shrink-0">Resume</a>
              </div>
            }
          </div>
        } @else {
          <div class="text-center py-12 rounded-xl border" style="border-color:var(--border-subtle);background:var(--bg-glass)">
            <div class="font-display text-xl font-bold mb-2">No enrolled courses yet</div>
            <p class="mb-6" style="color:var(--text-secondary)">Choose your first course from the catalogue.</p>
            <a routerLink="/catalogue" class="btn btn-primary">Browse catalogue</a>
          </div>
        }
      </div>

      <div class="glass-card-elevated p-6">
        <h2 class="font-display text-lg font-bold mb-5">Weekly Activity</h2>
        <div class="flex items-end gap-3 h-24 mb-3">
          @for(d of weekActivity();track d.day){
            <div class="flex-1 flex flex-col items-center gap-1.5">
              <div class="flex-1 w-full rounded-t-lg" [style.background]="d.done?'var(--accent-cyan)':'var(--bg-elevated)'" [style.min-height]="d.done?(d.mins/90*100)+'%':'20%'"></div>
              <span class="text-[0.65rem]" [style.color]="d.today?'var(--accent-cyan)':'var(--text-muted)'">{{d.day}}</span>
            </div>
          }
        </div>
        <div class="text-xs" style="color:var(--text-muted)">Total this week: <strong style="color:var(--text-primary)">{{weekTotal()}} minutes</strong></div>
      </div>
    </div>

    <div class="space-y-5">
      <div class="glass-card-elevated p-6 text-center">
        <div class="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4" style="background:linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))">{{initials()}}</div>
        <div class="font-display text-lg font-bold">{{fullName()}}</div>
        <div class="text-sm mb-3" style="color:var(--text-muted)">{{auth.currentUser()?.email}}</div>
        <div class="flex items-center justify-center gap-2 mb-4">
          <span class="badge badge-violet">XP {{xp()}}</span>
          <span class="badge badge-amber">{{streak()}} days</span>
        </div>
        <a routerLink="/candidat/profil" class="btn btn-ghost btn-sm btn-block">Edit Profile</a>
      </div>

      <div class="glass-card-elevated p-5">
        <div class="font-bold text-sm mb-3">Quick Actions</div>
        <div class="space-y-2">
          <a routerLink="/candidat/mes-cours" class="btn btn-ghost btn-sm btn-block">My Courses</a>
          <a routerLink="/candidat/certificats" class="btn btn-ghost btn-sm btn-block">Certificates</a>
          <a routerLink="/candidat/messages" class="btn btn-ghost btn-sm btn-block">Messages</a>
          <a routerLink="/catalogue" class="btn btn-primary btn-sm btn-block">Browse Courses</a>
        </div>
      </div>

      <div class="glass-card-elevated p-5">
        <div class="font-bold text-sm mb-3">Upcoming Quizzes</div>
        @if(upcomingQuizzes().length){
          <div class="space-y-2">
            @for(q of upcomingQuizzes();track q.title){
              <div class="flex items-center gap-3 p-3 rounded-lg" style="background:var(--bg-glass);border:1px solid var(--border-subtle)">
                <span class="badge badge-cyan text-[0.65rem]">Quiz</span>
                <div class="flex-1 min-w-0"><div class="text-sm font-semibold truncate">{{q.title}}</div><div class="text-xs" style="color:var(--text-muted)">{{q.course}} / {{q.due}}</div></div>
                <a routerLink="/candidat/quiz/1" class="btn btn-ghost btn-sm text-xs">Start</a>
              </div>
            }
          </div>
        } @else {
          <p class="text-sm" style="color:var(--text-secondary)">Enroll in a course to see quizzes here.</p>
        }
      </div>
    </div>
  </div>
</div>`
})
export class CandidatDashboardComponent {
  auth = inject(AuthService);
  private catalog = inject(CourseCatalogService);

  firstName = computed(() => this.auth.currentUser()?.prenom || 'Learner');
  fullName = computed(() => { const u = this.auth.currentUser(); return u ? `${u.prenom} ${u.nom}` : 'Learner'; });
  initials = computed(() => { const u = this.auth.currentUser(); return u ? `${u.prenom[0]}${u.nom[0]}` : 'L'; });
  xp = computed(() => this.auth.currentUser()?.xp || 0);
  streak = computed(() => this.auth.currentUser()?.streakJours || 0);
  courses = computed(() => this.catalog.getEnrolledCourses(this.ownerKey()).slice(0, 3));
  stats = computed(() => {
    const all = this.catalog.getEnrolledCourses(this.ownerKey());
    const completed = all.filter((course) => course.status === 'complete').length;
    const avg = all.length ? Math.round(all.reduce((sum, course) => sum + course.progress, 0) / all.length) : 0;
    return [
      {v:String(all.length),value:all.length,l:'Enrolled courses',i:'',ch: completed ? `${completed} completed` : '',g:'linear-gradient(90deg,#7c3aed,#00e5ff)'},
      {v:`${avg}%`,value:avg,suffix:'%',l:'Avg progress',i:'',ch: all.length ? 'Based on enrolled courses' : '',g:'linear-gradient(90deg,#10b981,#059669)'},
      {v:String(completed),value:completed,l:'Certificates',i:'',ch: completed ? 'Ready to download' : '',g:'linear-gradient(90deg,#f59e0b,#d97706)'},
      {v:String(this.xp()),value:this.xp(),l:'XP earned',i:'',ch: this.streak() ? `${this.streak()} day streak` : '',g:'linear-gradient(90deg,#f43f5e,#be123c)'}
    ];
  });
  weekActivity = computed(() => {
    const hasCourses = this.catalog.getEnrolledCourses(this.ownerKey()).length > 0;
    return [
      {day:'Mon',done:hasCourses,mins:hasCourses ? 20 : 0,today:false},
      {day:'Tue',done:false,mins:0,today:false},
      {day:'Wed',done:false,mins:0,today:false},
      {day:'Thu',done:false,mins:0,today:false},
      {day:'Fri',done:false,mins:0,today:false},
      {day:'Sat',done:false,mins:0,today:false},
      {day:'Sun',done:false,mins:0,today:true},
    ];
  });
  upcomingQuizzes = computed(() => this.catalog.getEnrolledCourses(this.ownerKey()).slice(0, 2).map((course) => ({
    title: `${course.title.split(':')[0]} Quiz`,
    course: course.category,
    due: course.progress ? 'Available now' : 'After first lesson',
  })));

  weekTotal(): number {
    return this.weekActivity().filter((day) => day.done).reduce((sum, day) => sum + day.mins, 0);
  }

  private ownerKey(): string {
    const user = this.auth.currentUser();
    return user?.id || user?.email || 'guest';
  }
}
