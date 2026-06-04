import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ProgressService extends ApiService {
  markLesson(coursId: string, leconId: string, completed = true, watchSeconds = 0): Observable<ApiResponse<any>> {
    return this.patch(`/progress/courses/${encodeURIComponent(coursId)}/lessons/${encodeURIComponent(leconId)}`, { completed, watchSeconds });
  }

  finalizeCourse(coursId: string): Observable<ApiResponse<any>> {
    return this.patch(`/progress/courses/${encodeURIComponent(coursId)}/finalize`, {});
  }

  canUseBackend(): boolean {
    const token = localStorage.getItem('accessToken') || '';
    return !!token && !token.startsWith('demo-token') && !token.startsWith('local-token');
  }
}
