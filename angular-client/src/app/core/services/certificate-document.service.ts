import { Injectable, inject } from '@angular/core';
import { PdfService } from './pdf.service';

export interface CertificateDocumentInput {
  recipientName: string;
  course: string;
  instructor?: string;
  date: string;
  duration?: string;
  score: number;
  code: string;
  verifyUrl: string;
}

@Injectable({ providedIn: 'root' })
export class CertificateDocumentService {
  private pdf = inject(PdfService);
  readonly width = 1600;
  readonly height = 1100;

  downloadPdf(input: CertificateDocumentInput): void {
    const dataUrl = this.renderJpeg(input);
    this.pdf.downloadJpegDataUrl(dataUrl, `${this.fileBase(input.course)}.pdf`, this.width, this.height);
  }

  renderJpeg(input: CertificateDocumentInput): string {
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#f7fbff');
    gradient.addColorStop(0.55, '#eef6ff');
    gradient.addColorStop(1, '#fff7ed');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 18;
    ctx.strokeRect(54, 54, canvas.width - 108, canvas.height - 108);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 8;
    ctx.strokeRect(92, 92, canvas.width - 184, canvas.height - 184);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 34px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FORMINI PLATFORM', canvas.width / 2, 170);

    ctx.fillStyle = '#1d4ed8';
    ctx.font = '700 76px Georgia';
    ctx.fillText('Certificate of Completion', canvas.width / 2, 280);

    ctx.fillStyle = '#475569';
    ctx.font = '28px Arial';
    ctx.fillText('This certificate is proudly presented to', canvas.width / 2, 375);

    ctx.fillStyle = '#111827';
    ctx.font = '700 68px Georgia';
    ctx.fillText(input.recipientName, canvas.width / 2, 475);

    ctx.fillStyle = '#475569';
    ctx.font = '28px Arial';
    ctx.fillText('for successfully completing', canvas.width / 2, 555);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 46px Arial';
    this.drawCenteredWrappedText(ctx, input.course, canvas.width / 2, 625, 1180, 54);

    ctx.fillStyle = '#334155';
    ctx.font = '30px Arial';
    ctx.fillText(`Score: ${input.score}%`, 390, 810);
    ctx.fillText(`Issued: ${input.date}`, canvas.width - 390, 810);

    if (input.instructor || input.duration) {
      ctx.fillStyle = '#64748b';
      ctx.font = '24px Arial';
      const detail = [input.instructor ? `Instructor: ${input.instructor}` : '', input.duration ? `Duration: ${input.duration}` : '']
        .filter(Boolean)
        .join('  |  ');
      ctx.fillText(detail, canvas.width / 2, 858);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 24px monospace';
    ctx.fillText(input.code, canvas.width / 2, 910);

    ctx.fillStyle = '#64748b';
    ctx.font = '22px Arial';
    ctx.fillText(`Verify at ${input.verifyUrl}`, canvas.width / 2, 962);

    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 760, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 18px Arial';
    ctx.fillText('VERIFIED', canvas.width / 2, 752);
    ctx.fillText('CERT', canvas.width / 2, 778);

    return canvas.toDataURL('image/jpeg', 0.94);
  }

  fileBase(course: string): string {
    const courseKey = this.courseKey(course);
    return `seo-image-188-ut_${courseKey}_certificate_2023${courseKey}course`;
  }

  codeForCourse(course: string): string {
    return `FORM-2026-${String(course || 'CERT').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)}`;
  }

  private drawCenteredWrappedText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): void {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = '';
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    lines.slice(0, 2).forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
  }

  private courseKey(courseName: string): string {
    const course = String(courseName || '').toLowerCase();
    if (course.includes('machine learning') || course.includes('ai') || course.includes('ia') || course.includes('ml')) return 'aiml';
    if (course.includes('react')) return 'react';
    if (course.includes('figma') || course.includes('design')) return 'design';
    if (course.includes('data')) return 'data';
    return course
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 12) || 'formini';
  }
}
