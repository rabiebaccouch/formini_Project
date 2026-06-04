import { Controller, Get, Param } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { CertificatesService } from './certificates.service';

@Controller('certificats')
export class CertificatesController {
  constructor(private readonly certificates: CertificatesService) {}

  @Get('verify/:code')
  async verify(@Param('code') code: string) {
    return ok(await this.certificates.verify(code), 'Certificate verified');
  }
}
