import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models';
import { ApiService } from './api.service';

export interface CertificateVerification {
  valid: boolean;
  code: string;
  name?: string;
  course?: string;
  date?: string;
  score?: number;
  source?: 'backend' | 'local' | 'demo';
}

@Injectable({ providedIn: 'root' })
export class CertificateService extends ApiService {
  verify(code: string): Observable<ApiResponse<CertificateVerification>> {
    return this.get<CertificateVerification>(`/certificats/verify/${encodeURIComponent(code)}`);
  }
}
