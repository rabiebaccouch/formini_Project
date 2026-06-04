import { Injectable, signal } from '@angular/core';

export interface Toast {
  message: string;
  title?: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toasts = signal<Toast[]>([]);
  
  success(message: string, title?: string) {
    this.show({ message, title, type: 'success' });
  }
  
  error(message: string, title?: string) {
    this.show({ message, title, type: 'error' });
  }
  
  warning(message: string, title?: string) {
    this.show({ message, title, type: 'warning' });
  }
  
  info(message: string, title?: string) {
    this.show({ message, title, type: 'info' });
  }
  
  private show(toast: Toast) {
    this.toasts.update(current => [...current, toast]);
    setTimeout(() => this.dismiss(toast), 3000);
  }
  
  dismiss(toast: Toast) {
    this.toasts.update(current => current.filter(t => t !== toast));
  }
  
  getToasts() {
    return this.toasts;
  }
}