import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UploadController } from './upload.controller';

@Module({
  imports: [ConfigModule, JwtModule.register({})],
  controllers: [UploadController],
})
export class UploadModule {}
