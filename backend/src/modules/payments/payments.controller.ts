import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { CurrentUser, RequestUser } from '../../common/current-user.decorator';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { PaymentsService } from './payments.service';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('checkout')
  async checkout(@CurrentUser() user: RequestUser, @Body() dto: { coursId?: string; amount: number; currency?: string }) {
    return ok(await this.payments.checkout(user.sub, dto), 'Payment confirmed');
  }

  @Get('mine')
  async mine(@CurrentUser() user: RequestUser) {
    return ok(await this.payments.mine(user.sub), 'Payments loaded');
  }
}
