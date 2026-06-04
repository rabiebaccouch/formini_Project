import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { Payment } from './payment.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
    private readonly config: ConfigService,
    private readonly activityLogs: ActivityLogsService,
  ) {}

  async checkout(userId: string, dto: { coursId?: string; amount: number; currency?: string }) {
    const stripeKey = this.config.get<string>('STRIPE_SECRET_KEY');
    if (stripeKey?.startsWith('sk_')) return this.createStripeCheckout(userId, dto, stripeKey);

    const payment = await this.payments.save(this.payments.create({
      utilisateurId: userId,
      coursId: dto.coursId || null,
      amount: Number(dto.amount || 0).toFixed(2),
      currency: dto.currency || 'USD',
      status: 'PAID',
      providerRef: `demo_${randomUUID()}`,
    }));
    await this.activityLogs.record({
      utilisateurId: userId,
      actorRole: 'USER',
      action: 'payment',
      metadata: { paymentId: payment.id, coursId: payment.coursId, amount: payment.amount, currency: payment.currency, provider: 'simulated', status: payment.status },
    });
    return {
      id: payment.id,
      coursId: payment.coursId,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: payment.status,
      providerRef: payment.providerRef,
      provider: 'simulated',
      createdAt: payment.createdAt,
    };
  }

  async mine(userId: string) {
    const rows = await this.payments.find({ where: { utilisateurId: userId }, order: { createdAt: 'DESC' } });
    return rows.map((payment) => ({ ...payment, amount: Number(payment.amount) }));
  }

  private async createStripeCheckout(userId: string, dto: { coursId?: string; amount: number; currency?: string }, stripeKey: string) {
    const appUrl = this.config.get<string>('APP_URL') || 'http://localhost:4200';
    const payment = await this.payments.save(this.payments.create({
      utilisateurId: userId,
      coursId: dto.coursId || null,
      amount: Number(dto.amount || 0).toFixed(2),
      currency: dto.currency || 'USD',
      status: 'PENDING',
      providerRef: `stripe_pending_${randomUUID()}`,
    }));
    const body = new URLSearchParams({
      mode: 'payment',
      success_url: `${appUrl}/candidat/mes-cours?payment=success&paymentId=${payment.id}`,
      cancel_url: `${appUrl}/catalogue?payment=cancelled`,
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': (dto.currency || 'USD').toLowerCase(),
      'line_items[0][price_data][unit_amount]': String(Math.max(50, Math.round(Number(dto.amount || 0) * 100))),
      'line_items[0][price_data][product_data][name]': 'Formini course enrollment',
      client_reference_id: payment.id,
      'metadata[paymentId]': payment.id,
      'metadata[userId]': userId,
      'metadata[coursId]': dto.coursId || '',
    });
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });
    if (!response.ok) {
      payment.status = 'FAILED';
      await this.payments.save(payment);
      throw new Error('Stripe checkout session could not be created.');
    }
    const session = await response.json() as { id: string; url: string };
    payment.providerRef = session.id;
    await this.payments.save(payment);
    await this.activityLogs.record({
      utilisateurId: userId,
      actorRole: 'USER',
      action: 'payment',
      metadata: { paymentId: payment.id, coursId: payment.coursId, amount: payment.amount, currency: payment.currency, provider: 'stripe', status: payment.status },
    });
    return {
      id: payment.id,
      coursId: payment.coursId,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: payment.status,
      provider: 'stripe',
      providerRef: session.id,
      checkoutUrl: session.url,
      createdAt: payment.createdAt,
    };
  }
}
