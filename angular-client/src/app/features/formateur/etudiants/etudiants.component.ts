import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from '../../../core/services/message.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

interface Student {
  id: number; name: string; email: string; initials: string; gradient: string;
  course: string; progress: number; score: number|null; status: string; enrolled: string;
  attendance: number; lastActive: string;
}

@Component({ selector:'app-etudiants', standalone:true, imports:[CommonModule,FormsModule,RouterLink,IconComponent], template:`
<div class="p-6 lg:p-8 max-w-[1400px] mx-auto">
  <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
    <div><h1 class="font-display text-3xl font-bold mb-1">Students</h1><p style="color:var(--text-secondary)">Manage and monitor your {{students.length}} enrolled students</p></div>
    <div class="flex gap-3">
      <input [(ngModel)]="search" type="text" placeholder="Search students" class="form-input py-2 text-sm w-48"/>
      <select [(ngModel)]="courseFilter" class="form-input py-2 text-sm">
        <option value="">All courses</option>
        @for(c of courseList;track c){<option>{{c}}</option>}
      </select>
      <select [(ngModel)]="statusFilter" class="form-input py-2 text-sm">
        <option value="">All statuses</option>
        <option>active</option><option>complete</option><option>inactive</option>
      </select>
    </div>
  </div>

  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#00e5ff,#0891b2)"><div class="stat-value">2,840</div><div class="stat-label">Total students</div></div>
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#10b981,#059669)"><div class="stat-value">78%</div><div class="stat-label">Avg completion</div></div>
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#7c3aed,#5b21b6)"><div class="stat-value">4.9</div><div class="stat-label">Avg rating given</div></div>
    <div class="stat-card" style="--stat-line:linear-gradient(90deg,#f59e0b,#d97706)"><div class="stat-value">1,240</div><div class="stat-label">Certificates issued</div></div>
  </div>

  <div class="glass-card-elevated overflow-hidden">
    <div class="overflow-x-auto">
      <table class="data-table">
        <thead>
          <tr>
            <th>Student</th><th>Course</th><th>Progress</th><th>Score</th>
            <th>Attendance</th><th>Status</th><th>Enrolled</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for(s of filtered();track s.id){
            <tr>
              <td>
                <div class="flex items-center gap-3">
                  <div class="avatar avatar-sm text-xs font-bold flex-shrink-0" [style.background]="s.gradient" style="color:#fff">{{s.initials}}</div>
                  <div>
                    <div class="font-semibold text-sm" style="color:var(--text-primary)">{{s.name}}</div>
                    <div class="text-xs" style="color:var(--text-muted)">{{s.email}}</div>
                  </div>
                </div>
              </td>
              <td class="text-sm">{{s.course}}</td>
              <td>
                <div class="flex items-center gap-2">
                  <div class="w-20 h-1.5 rounded-full overflow-hidden" style="background:var(--bg-elevated)">
                    <div class="h-full rounded-full" style="background:linear-gradient(90deg,var(--accent-violet),var(--accent-cyan))" [style.width]="s.progress+'%'"></div>
                  </div>
                  <span class="text-xs">{{s.progress}}%</span>
                </div>
              </td>
              <td class="text-sm font-semibold" [style.color]="s.score && s.score>=70?'#34d399':'var(--text-muted)'">
                @if(editingScore()===s.id){
                  <input type="number" class="form-input py-1 w-16 text-xs" [value]="s.score||0" (change)="updateScore(s,$event)" min="0" max="100"/>
                }@else{
                  <span (click)="editingScore.set(s.id)" class="cursor-pointer" title="Click to edit">{{s.score?s.score+'%':''}}</span>
                }
              </td>
              <td>
                <div class="flex items-center gap-1.5">
                  <button (click)="updateAttendance(s,-1)" class="w-7 h-7 inline-flex items-center justify-center rounded-lg border" style="background:rgba(244,63,94,0.1);border-color:rgba(244,63,94,0.25);color:#f43f5e" title="Decrease attendance by 1"><app-icon name="x" [size]="13"></app-icon></button>
                  <input type="number" class="form-input py-1 px-1 w-16 text-xs text-center" [ngModel]="s.attendance" (ngModelChange)="setAttendance(s,$event)" min="0" max="100" step="1" [style.color]="s.attendance>=80?'#34d399':s.attendance>=60?'#f59e0b':'#f43f5e'"/>
                  <span class="text-xs text-[var(--text-muted)]">%</span>
                  <button (click)="updateAttendance(s,1)" class="w-7 h-7 inline-flex items-center justify-center rounded-lg border" style="background:rgba(16,185,129,0.1);border-color:rgba(16,185,129,0.25);color:#34d399" title="Increase attendance by 1"><app-icon name="plus" [size]="13"></app-icon></button>
                </div>
              </td>
              <td>
                <select class="text-xs rounded-lg px-2 py-1 border cursor-pointer" style="background:var(--bg-elevated);border-color:var(--border-subtle);color:var(--text-secondary)" [value]="s.status" (change)="updateStatus(s,$event)">
                  <option value="active">Active</option>
                  <option value="complete">Complete</option>
                  <option value="inactive">Inactive</option>
                </select>
              </td>
              <td class="text-xs" style="color:var(--text-muted)">{{s.enrolled}}</td>
              <td>
                <div class="flex gap-1">
                  <button (click)="messageStudent(s)" class="btn btn-ghost btn-sm text-xs" title="Message"><app-icon name="message" [size]="14"></app-icon></button>
                  <button (click)="addProgress(s)" class="btn btn-ghost btn-sm text-xs" title="Add progress"><app-icon name="plus" [size]="14"></app-icon></button>
                  <button (click)="viewProfile(s)" class="btn btn-ghost btn-sm text-xs" title="View profile"><app-icon name="user" [size]="14"></app-icon></button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if(filtered().length===0){<div class="text-center py-12" style="color:var(--text-muted)">No students found</div>}
  </div>

  <!-- Student profile modal -->
  @if(selectedStudent()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.8)">
      <div class="glass-card-elevated p-6 w-full max-w-md">
        <div class="flex items-center gap-4 mb-5">
          <div class="avatar text-lg font-bold" [style.background]="selectedStudent()!.gradient" style="color:#fff">{{selectedStudent()!.initials}}</div>
          <div>
            <div class="font-display text-xl font-bold">{{selectedStudent()!.name}}</div>
            <div class="text-sm" style="color:var(--text-muted)">{{selectedStudent()!.email}}</div>
          </div>
          <button (click)="selectedStudent.set(null)" class="ml-auto text-xl" style="background:none;border:none;color:var(--text-muted);cursor:pointer" title="Close"><app-icon name="x" [size]="18"></app-icon></button>
        </div>
        <div class="grid grid-cols-2 gap-3 mb-5">
          <div class="p-3 rounded-xl text-center" style="background:var(--bg-elevated)"><div class="font-bold text-lg">{{selectedStudent()!.progress}}%</div><div class="text-xs" style="color:var(--text-muted)">Progress</div></div>
          <div class="p-3 rounded-xl text-center" style="background:var(--bg-elevated)"><div class="font-bold text-lg">{{selectedStudent()!.score||''}}{{selectedStudent()!.score?'%':''}}</div><div class="text-xs" style="color:var(--text-muted)">Score</div></div>
          <div class="p-3 rounded-xl text-center" style="background:var(--bg-elevated)"><div class="font-bold text-lg">{{selectedStudent()!.attendance}}%</div><div class="text-xs" style="color:var(--text-muted)">Attendance</div></div>
          <div class="p-3 rounded-xl text-center" style="background:var(--bg-elevated)"><div class="font-bold text-lg">{{selectedStudent()!.status}}</div><div class="text-xs" style="color:var(--text-muted)">Status</div></div>
        </div>
        <div class="text-sm mb-2" style="color:var(--text-secondary)">Last active: {{selectedStudent()!.lastActive}}</div>
        <div class="flex gap-3 mt-4">
          <button (click)="messageStudent(selectedStudent()!)" class="btn btn-primary flex-1"><app-icon name="message" [size]="16"></app-icon>Send Message</button>
          <button (click)="selectedStudent.set(null)" class="btn btn-ghost flex-1">Close</button>
        </div>
      </div>
    </div>
  }

  <!-- Message modal -->
  @if(messagingStudent()){
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.8)">
      <div class="glass-card-elevated p-6 w-full max-w-md">
        <h3 class="font-display text-xl font-bold mb-1">Message {{messagingStudent()!.name}}</h3>
        <p class="text-sm mb-4" style="color:var(--text-muted)">{{messagingStudent()!.email}}</p>
        <textarea [(ngModel)]="messageText" class="form-input w-full mb-4" rows="4" placeholder="Write your message"></textarea>
        <div class="flex gap-3">
          <button (click)="sendMessage()" class="btn btn-primary flex-1" [disabled]="!messageText.trim()"><app-icon name="send" [size]="16"></app-icon>Send</button>
          <button (click)="messagingStudent.set(null)" class="btn btn-ghost flex-1">Cancel</button>
        </div>
      </div>
    </div>
  }
</div>`
})
export class EtudiantsComponent {
  private messageService = inject(MessageService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  search = ''; courseFilter = ''; statusFilter = '';
  editingScore = signal<number|null>(null);
  selectedStudent = signal<Student|null>(null);
  messagingStudent = signal<Student|null>(null);
  messageText = '';

  courseList = ['ML A-Z','React Dev','Figma','NestJS'];

  students: Student[] = [
    {id:1,name:'Amine Ouali',email:'amine@ex.com',initials:'AO',gradient:'linear-gradient(135deg,#7c3aed,#00e5ff)',course:'ML A-Z',progress:89,score:92,status:'active',enrolled:'Jan 10',attendance:94,lastActive:'2h ago'},
    {id:2,name:'Youssef Belhaj',email:'youssef@ex.com',initials:'YB',gradient:'linear-gradient(135deg,#0891b2,#00e5ff)',course:'React Dev',progress:72,score:85,status:'active',enrolled:'Jan 15',attendance:88,lastActive:'Yesterday'},
    {id:3,name:'Nadia Benali',email:'nadia@ex.com',initials:'NB',gradient:'linear-gradient(135deg,#15803d,#4ade80)',course:'Figma',progress:100,score:96,status:'complete',enrolled:'Feb 2',attendance:100,lastActive:'3d ago'},
    {id:4,name:'Karim Hamdi',email:'karim.h@ex.com',initials:'KH',gradient:'linear-gradient(135deg,#c2410c,#f97316)',course:'ML A-Z',progress:45,score:78,status:'active',enrolled:'Feb 8',attendance:72,lastActive:'5h ago'},
    {id:5,name:'Lina Bouzid',email:'lina@ex.com',initials:'LB',gradient:'linear-gradient(135deg,#7e22ce,#a855f7)',course:'React Dev',progress:20,score:null,status:'active',enrolled:'Mar 1',attendance:65,lastActive:'3d ago'},
    {id:6,name:'Omar Tlili',email:'omar@ex.com',initials:'OT',gradient:'linear-gradient(135deg,#0284c7,#38bdf8)',course:'Figma',progress:100,score:94,status:'complete',enrolled:'Jan 20',attendance:98,lastActive:'1w ago'},
    {id:7,name:'Fatima Zahra',email:'fatima@ex.com',initials:'FZ',gradient:'linear-gradient(135deg,#be123c,#fb7185)',course:'ML A-Z',progress:0,score:null,status:'inactive',enrolled:'Mar 10',attendance:30,lastActive:'2w ago'},
  ];

  filtered() {
    return this.students.filter(s =>
      (!this.search || s.name.toLowerCase().includes(this.search.toLowerCase()) || s.email.includes(this.search)) &&
      (!this.courseFilter || s.course === this.courseFilter) &&
      (!this.statusFilter || s.status === this.statusFilter)
    );
  }

  updateScore(s: Student, e: Event): void {
    s.score = parseInt((e.target as HTMLInputElement).value) || 0;
    this.editingScore.set(null);
  }
  updateAttendance(s: Student, delta: number): void {
    this.setAttendance(s, s.attendance + delta);
  }
  setAttendance(s: Student, value: number | string): void {
    const next = Number(value);
    s.attendance = Number.isFinite(next) ? Math.max(0, Math.min(100, Math.round(next))) : 0;
  }
  updateStatus(s: Student, e: Event): void {
    s.status = (e.target as HTMLSelectElement).value;
    if (s.status === 'complete') s.progress = 100;
  }
  addProgress(s: Student): void {
    s.progress = Math.min(100, s.progress + 5);
    if (s.progress === 100) s.status = 'complete';
  }
  viewProfile(s: Student): void { this.selectedStudent.set(s); }
  messageStudent(s: Student): void {
    this.selectedStudent.set(null);
    this.messagingStudent.set(s);
    this.messageText = '';
  }
  sendMessage(): void {
    const student = this.messagingStudent();
    const text = this.messageText.trim();
    if (!student || !text) return;
    const senderId = this.auth.currentUser()?.id || 'demo-f-001';
    const recipientId = this.messageService.userIdForEmail(student.email, `student-${student.id}`);
    this.messageService.sendMessage(senderId, recipientId, text).subscribe();
    this.toast.success('Message sent', `Your message was sent to ${student.name}.`);
    this.messageText = '';
    this.messagingStudent.set(null);
  }
}
