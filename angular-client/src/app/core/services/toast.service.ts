import { Injectable, signal } from '@angular/core';
export type ToastType = 'success'|'error'|'warning'|'info';
export interface Toast { id: string; type: ToastType; title: string; message?: string; duration?: number; }
@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<Toast[]>([]);
  toasts = this._toasts.asReadonly();
  show(type: ToastType, title: string, message?: string, duration=4000): void {
    const id = Date.now().toString();
    this._toasts.update(ts=>[...ts, {id,type,title,message,duration}]);
    if(duration>0) setTimeout(()=>this.dismiss(id), duration);
  }
  success(title: string, message?: string): void { this.show('success', title, message); }
  error(title: string, message?: string): void   { this.show('error', title, message); }
  warning(title: string, message?: string): void  { this.show('warning', title, message); }
  info(title: string, message?: string): void     { this.show('info', title, message); }
  dismiss(id: string): void { this._toasts.update(ts=>ts.filter(t=>t.id!==id)); }
}
