import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiService } from './api.service';

export interface UploadedImage {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface UploadedFile {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

@Injectable({ providedIn: 'root' })
export class UploadService extends ApiService {
  uploadImage(file: File): Observable<UploadedImage> {
    const formData = new FormData();
    formData.append('file', file);
    return this.uploadFile<UploadedImage>('/upload/image', formData).pipe(
      map((response) => ({
        ...response.data,
        url: this.absoluteUrl(response.data.url),
      })),
    );
  }

  uploadMessageFile(file: File): Observable<UploadedFile> {
    const formData = new FormData();
    formData.append('file', file);
    return this.uploadFile<UploadedFile>('/upload/message-file', formData).pipe(
      map((response) => ({
        ...response.data,
        url: this.absoluteUrl(response.data.url),
      })),
    );
  }

  canUseBackendUpload(): boolean {
    const token = localStorage.getItem('accessToken') || '';
    return !!token && !token.startsWith('demo-token') && !token.startsWith('local-token');
  }

  private absoluteUrl(url: string): string {
    if (!url || /^https?:\/\//i.test(url)) return url;
    const origin = environment.apiUrl.replace(/\/api\/v\d+\/?$/, '');
    return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }
}
