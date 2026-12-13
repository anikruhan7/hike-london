import { Module } from '@nestjs/common';
import { SiteContentModule } from '../site-content/site-content.module';
import { ExportsController } from './exports.controller';

@Module({
  imports: [SiteContentModule],
  controllers: [ExportsController],
})
export class ExportsModule {}
