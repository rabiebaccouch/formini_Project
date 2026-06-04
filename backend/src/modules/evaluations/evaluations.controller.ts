import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { CurrentUser, RequestUser } from '../../common/current-user.decorator';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { Roles } from '../../common/roles.decorator';
import { RolesGuard } from '../../common/roles.guard';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { EvaluationsService } from './evaluations.service';

@Controller('evaluations')
export class EvaluationsController {
  constructor(private readonly evaluations: EvaluationsService) {}

  @Get('cours/:coursId')
  async listForCourse(@Param('coursId') coursId: string) {
    return ok(await this.evaluations.listForCourse(coursId), 'Evaluations loaded');
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return ok(await this.evaluations.get(id), 'Evaluation loaded');
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('FORMATEUR', 'ADMIN')
  async create(@Body() dto: CreateEvaluationDto) {
    return ok(await this.evaluations.create(dto), 'Evaluation created');
  }

  @Post(':id/attempts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CANDIDAT')
  async submit(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body() dto: SubmitAttemptDto) {
    return ok(await this.evaluations.submit(user.sub, id, dto), 'Attempt submitted');
  }

  @Get('attempts/me/history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CANDIDAT')
  async history(@CurrentUser() user: RequestUser) {
    return ok(await this.evaluations.history(user.sub), 'Quiz history loaded');
  }

  @Get(':id/analytics/questions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('FORMATEUR', 'ADMIN')
  async questionAnalytics(@Param('id') id: string) {
    return ok(await this.evaluations.questionAnalytics(id), 'Question analytics loaded');
  }
}
