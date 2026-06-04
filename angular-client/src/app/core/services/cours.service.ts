import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Cours, FilterCoursDto, PaginatedResponse, ApiResponse, Inscription } from '../models/index';
@Injectable({ providedIn: 'root' })
export class CoursService extends ApiService {
  getAll(filter?: FilterCoursDto): Observable<PaginatedResponse<Cours>> { return this.getList<Cours>('/cours', filter as any); }
  getBySlug(slug: string): Observable<ApiResponse<Cours>> { return this.get<Cours>(`/cours/${slug}`); }
  create(dto: Partial<Cours>): Observable<ApiResponse<Cours>> { return this.post<Cours>('/cours', dto); }
  update(id: string, dto: Partial<Cours>): Observable<ApiResponse<Cours>> { return this.put<Cours>(`/cours/${id}`, dto); }
  submitForReview(id: string): Observable<ApiResponse<any>> { return this.patch(`/cours/${id}/soumettre`); }
  getMesCours(): Observable<ApiResponse<Cours[]>> { return this.get<Cours[]>('/cours/formateur/mes-cours'); }
  inscrire(coursId: string): Observable<ApiResponse<Inscription>> { return this.post<Inscription>(`/inscriptions/${coursId}`, {}); }
  getMesInscriptions(): Observable<ApiResponse<Inscription[]>> { return this.get<Inscription[]>('/inscriptions/mes-cours'); }
}
