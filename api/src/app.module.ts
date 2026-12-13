import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AppController } from './app.controller';
import { AuthModule } from './modules/auth/auth.module';
import { SolutionsModule } from './modules/solutions/solutions.module';
import { IndustriesModule } from './modules/industries/industries.module';
import { PricingModule } from './modules/pricing/pricing.module';
import { BlogModule } from './modules/blog/blog.module';
import { TestimonialsModule } from './modules/testimonials/testimonials.module';
import { PartnersModule } from './modules/partners/partners.module';
import { ClientsModule } from './modules/clients/clients.module';
import { ProductsModule } from './modules/products/products.module';
import { DemoRequestsModule } from './modules/demo-requests/demo-requests.module';
import { RoiModule } from './modules/roi/roi.module';
import { SiteContentModule } from './modules/site-content/site-content.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { ExportsModule } from './modules/exports/exports.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SolutionsModule,
    IndustriesModule,
    PricingModule,
    BlogModule,
    TestimonialsModule,
    PartnersModule,
    ClientsModule,
    ProductsModule,
    DemoRequestsModule,
    RoiModule,
    SiteContentModule,
    AnalyticsModule,
    ExportsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
