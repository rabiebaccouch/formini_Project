import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Repository } from 'typeorm';
import { Candidat } from '../auth/entities/candidat.entity';
import { Cours } from '../catalogue/entities/cours.entity';
import { Certificate } from './certificate.entity';

@Injectable()
export class CertificatesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Certificate) private readonly certificates: Repository<Certificate>,
  ) {}

  async verify(code: string) {
    const certificate = await this.certificates.findOne({ where: { codeVerification: code, valide: true } });
    if (!certificate) throw new NotFoundException('Certificate not found or no longer valid.');
    const [candidate, course] = await Promise.all([
      this.dataSource.getRepository(Candidat).findOne({ where: { id: certificate.candidatId }, relations: { utilisateur: true } }),
      this.dataSource.getRepository(Cours).findOne({ where: { id: certificate.coursId } }),
    ]);
    return {
      valid: true,
      id: certificate.id,
      code: certificate.codeVerification,
      codeVerification: certificate.codeVerification,
      name: candidate?.utilisateur ? `${candidate.utilisateur.prenom} ${candidate.utilisateur.nom}`.trim() : undefined,
      course: course?.titre,
      coursId: certificate.coursId,
      candidatId: certificate.candidatId,
      date: certificate.dateEmission,
      score: Number(certificate.scoreObtenu),
      scoreObtenu: Number(certificate.scoreObtenu),
      qrCodeUrl: certificate.qrCodeUrl,
      pdfUrl: certificate.pdfUrl,
    };
  }
}
