import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';
import { SupportController } from './support.controller';
import { SupportService } from './support.service';
import { SupportTicket } from './support-ticket.entity';

@Module({
  imports: [ConfigModule, JwtModule.register({}), ActivityLogsModule, TypeOrmModule.forFeature([SupportTicket])],
  controllers: [SupportController],
  providers: [SupportService],
})
export class SupportModule {}
