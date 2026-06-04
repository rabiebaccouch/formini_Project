import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ExportService {
  csv(filename: string, rows: Record<string, unknown>[]): void {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const body = rows.map((row) => headers.map((header) => this.escape(row[header])).join(','));
    this.download(filename.endsWith('.csv') ? filename : `${filename}.csv`, '\ufeff' + [headers.join(','), ...body].join('\r\n'), 'text/csv;charset=utf-8');
  }

  text(filename: string, content: string, type = 'text/plain;charset=utf-8'): void {
    this.download(filename, content, type);
  }

  private escape(value: unknown): string {
    const text = String(value ?? '');
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  private download(filename: string, content: string, type: string): void {
    const blob = new Blob([content], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
