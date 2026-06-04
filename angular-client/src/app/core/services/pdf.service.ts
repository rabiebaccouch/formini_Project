import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PdfService {
  download(title: string, lines: string[], filename: string): void {
    const safeLines = [title, '', ...lines].map((line) => this.clean(line));
    const content = [
      'BT',
      '/F1 22 Tf',
      '72 760 Td',
      `(${this.escape(safeLines[0])}) Tj`,
      '/F1 12 Tf',
      '0 -34 Td',
      ...safeLines.slice(1).flatMap((line) => [`(${this.escape(line)}) Tj`, '0 -18 Td']),
      'ET',
    ].join('\n');

    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    ];

    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [0];
    objects.forEach((obj, index) => {
      offsets.push(pdf.length);
      pdf += `${index + 1} 0 obj\n${obj}\nendobj\n`;
    });
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    offsets.slice(1).forEach((offset) => {
      pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
    });
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

    const blob = new Blob([pdf], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  downloadJpegDataUrl(dataUrl: string, filename: string, imageWidth: number, imageHeight: number): void {
    const imageBytes = this.dataUrlBytes(dataUrl);
    const pageWidth = 842;
    const pageHeight = 595;
    const margin = 28;
    const scale = Math.min((pageWidth - margin * 2) / imageWidth, (pageHeight - margin * 2) / imageHeight);
    const drawWidth = imageWidth * scale;
    const drawHeight = imageHeight * scale;
    const x = (pageWidth - drawWidth) / 2;
    const y = (pageHeight - drawHeight) / 2;
    const content = `q\n${this.num(drawWidth)} 0 0 ${this.num(drawHeight)} ${this.num(x)} ${this.num(y)} cm\n/Im1 Do\nQ\n`;
    const chunks: Uint8Array[] = [];
    const offsets: number[] = [0];
    let length = 0;
    const push = (chunk: string | Uint8Array) => {
      const bytes = typeof chunk === 'string' ? new TextEncoder().encode(chunk) : chunk;
      chunks.push(bytes);
      length += bytes.length;
    };
    const obj = (body: string | Uint8Array | Array<string | Uint8Array>) => {
      offsets.push(length);
      const id = offsets.length - 1;
      push(`${id} 0 obj\n`);
      if (Array.isArray(body)) body.forEach(push);
      else push(body);
      push('\nendobj\n');
    };

    push('%PDF-1.4\n');
    obj('<< /Type /Catalog /Pages 2 0 R >>');
    obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>`);
    obj([
      `<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imageBytes.length} >>\nstream\n`,
      imageBytes,
      '\nendstream',
    ]);
    obj(`<< /Length ${content.length} >>\nstream\n${content}endstream`);

    const xrefOffset = length;
    push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
    offsets.slice(1).forEach((offset) => push(`${String(offset).padStart(10, '0')} 00000 n \n`));
    push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

    const blob = new Blob(chunks, { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  private clean(value: string): string {
    return value.replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  private escape(value: string): string {
    return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  private dataUrlBytes(dataUrl: string): Uint8Array {
    const base64 = dataUrl.split(',')[1] || '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  private num(value: number): string {
    return Number(value.toFixed(2)).toString();
  }
}
