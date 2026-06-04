import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models';
import { ApiService } from './api.service';

export interface PaymentReceipt {
  id: string;
  coursId?: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  providerRef?: string;
  provider?: 'stripe' | 'simulated';
  checkoutUrl?: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService extends ApiService {
  checkout(coursId: string, amount: number, currency = 'USD'): Observable<ApiResponse<PaymentReceipt>> {
    return this.post<PaymentReceipt>('/payments/checkout', { coursId, amount, currency });
  }
}
