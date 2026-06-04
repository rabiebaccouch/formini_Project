import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { CurrentUser, RequestUser } from '../../common/current-user.decorator';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { Roles } from '../../common/roles.decorator';
import { RolesGuard } from '../../common/roles.guard';
import { BroadcastDto } from './dto/broadcast.dto';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  async list(@CurrentUser() user: RequestUser) {
    return ok(await this.notifications.list(user.sub), 'Notifications loaded');
  }

  @Patch(':id/read')
  async markRead(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return ok(await this.notifications.markRead(user.sub, id), 'Notification marked as read');
  }

  @Patch('tout-lire')
  async markAllRead(@CurrentUser() user: RequestUser) {
    return ok(await this.notifications.markAllRead(user.sub), 'Notifications marked as read');
  }

  @Post('broadcast')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async broadcast(@Body() dto: BroadcastDto) {
    return ok(await this.notifications.broadcast(dto), 'Broadcast delivered');
  }
}
