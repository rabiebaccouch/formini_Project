import { Body, Controller, Param, Patch, UseGuards } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { CurrentUser, RequestUser } from '../../common/current-user.decorator';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { Roles } from '../../common/roles.decorator';
import { RolesGuard } from '../../common/roles.guard';
import { ProgressService } from './progress.service';

@Controller('progress')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('CANDIDAT')
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Patch('courses/:coursId/lessons/:leconId')
  async markLesson(@CurrentUser() user: RequestUser, @Param('coursId') coursId: string, @Param('leconId') leconId: string, @Body() dto: { completed?: boolean; watchSeconds?: number }) {
    return ok(await this.progress.markLesson(user.sub, coursId, leconId, dto), 'Lesson progress saved');
  }

  @Patch('courses/:coursId/finalize')
  async finalize(@CurrentUser() user: RequestUser, @Param('coursId') coursId: string) {
    return ok(await this.progress.finalize(user.sub, coursId), 'Course completion checked');
  }
}
