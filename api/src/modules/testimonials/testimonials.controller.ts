import { Controller, Get, Inject } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('api/v1/testimonials')
export class TestimonialsController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    return this.prisma.testimonial.findMany({
      orderBy: [{ featured: 'desc' }, { companyName: 'asc' }],
    });
  }
}
