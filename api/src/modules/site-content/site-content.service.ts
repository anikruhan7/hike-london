import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  DEFAULT_SITE_CONTENT,
  SITE_CONTENT_KEYS,
  type SiteContentKey,
} from './siteContent.defaults';

@Injectable()
export class SiteContentService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async getMergedSiteContent() {
    const rows = await this.prisma.siteContent.findMany();
    const merged: Record<string, unknown> = structuredClone(DEFAULT_SITE_CONTENT);
    for (const row of rows) {
      if (SITE_CONTENT_KEYS.includes(row.key as SiteContentKey)) {
        try {
          const parsed = JSON.parse(row.valueJson);
          const defVal = merged[row.key];
          if (
            parsed &&
            typeof parsed === 'object' &&
            !Array.isArray(parsed) &&
            defVal &&
            typeof defVal === 'object' &&
            !Array.isArray(defVal)
          ) {
            merged[row.key] = { ...defVal, ...parsed };
          } else {
            merged[row.key] = parsed;
          }
        } catch {
          // Keep clean default on malformed JSON
        }
      }
    }
    return merged as typeof DEFAULT_SITE_CONTENT;
  }
}
