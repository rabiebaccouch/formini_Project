import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { Roles } from '../../common/roles.decorator';
import { RolesGuard } from '../../common/roles.guard';
import { SupportService } from './support.service';

@Controller('support')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Post('tickets')
  async create(@Body() dto: { type?: string; subject?: string; message?: string; email?: string; courseId?: string }) {
    return ok(await this.support.create(dto), 'Support ticket created');
  }

  @Get('tickets')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async list(@Query() query: any) {
    return ok(await this.support.list(query), 'Support tickets loaded');
  }
}
