import { Module } from '@nestjs/common';
import { TestRunnerController } from './test-runner.controller';
import { TestRunnerService } from './test-runner.service';

@Module({
  controllers: [TestRunnerController],
  providers: [TestRunnerService],
})
export class TestRunnerModule {}

