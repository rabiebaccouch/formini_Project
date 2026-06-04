import { Controller, Get, Post } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { TestRunnerService } from './test-runner.service';

@Controller('admin/test-runner')
export class TestRunnerController {
  constructor(private readonly runner: TestRunnerService) {}

  @Get('status')
  async status() {
    return ok(await this.runner.status(), 'Test runner status loaded');
  }

  @Post('start')
  async start() {
    return ok(await this.runner.start(), 'Test runner started');
  }
}
