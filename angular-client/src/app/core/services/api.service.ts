import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PaginatedResponse } from '../models/index';

@Injectable({ providedIn: 'root' })
export class ApiService {
  protected readonly http = inject(HttpClient);
  protected readonly baseUrl = environment.apiUrl;

  get<T>(path: string, params?: Record<string,any>): Observable<ApiResponse<T>> {
    let p = new HttpParams();
    if(params) Object.entries(params).forEach(([k,v])=>{ if(v!=null&&v!=='') p=p.set(k,String(v)); });
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}${path}`, { params: p });
  }

  getList<T>(path: string, params?: Record<string,any>): Observable<PaginatedResponse<T>> {
    let p = new HttpParams();
    if(params) Object.entries(params).forEach(([k,v])=>{ if(v!=null&&v!=='') p=p.set(k,String(v)); });
    return this.http.get<PaginatedResponse<T>>(`${this.baseUrl}${path}`, { params: p });
  }

  post<T>(path: string, body: any): Observable<ApiResponse<T>> { return this.http.post<ApiResponse<T>>(`${this.baseUrl}${path}`, body); }
  put<T>(path: string, body: any): Observable<ApiResponse<T>> { return this.http.put<ApiResponse<T>>(`${this.baseUrl}${path}`, body); }
  patch<T>(path: string, body?: any): Observable<ApiResponse<T>> { return this.http.patch<ApiResponse<T>>(`${this.baseUrl}${path}`, body??{}); }
  delete<T>(path: string): Observable<ApiResponse<T>> { return this.http.delete<ApiResponse<T>>(`${this.baseUrl}${path}`); }
  uploadFile<T>(path: string, fd: FormData): Observable<ApiResponse<T>> { return this.http.post<ApiResponse<T>>(`${this.baseUrl}${path}`, fd); }
}
