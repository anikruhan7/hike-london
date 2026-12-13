import crypto from 'node:crypto';
import { Body, Controller, Get, Inject, Post } from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service';
import { HttpError } from '../../middleware/errorHandler';
import {
  calculateOrderTotals,
  DEFAULT_PROMO_DISCOUNT_RATE,
  roundCurrency,
} from '../../utils/commerceMath';

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive().max(500),
      })
    )
    .min(1)
    .max(100),
  applyVipDiscount: z.boolean().optional().default(false),
  fulfillment: z.enum(['COLLECT', 'DELIVERY']).optional().default('COLLECT'),
  paymentMethod: z.enum(['CARD', 'CASH', 'GIFT_CARD']).optional().default('CARD'),
});

@Controller('api/v1/products')
export class ProductsController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    const products = await this.prisma.product.findMany({
      include: { store: true },
      orderBy: { sku: 'asc' },
    });
    return products.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      category: p.category,
      price: roundCurrency(p.price),
      stockOnHand: p.stockOnHand,
      stockAllocated: p.stockAllocated,
      loyaltyPoints: p.loyaltyPoints,
      status: p.status,
      channels: JSON.parse(p.channelsJson),
      storeName: p.store.name,
    }));
  }

  @Post('checkout')
  async checkout(@Body() body: unknown) {
    const parsed = checkoutSchema.parse(body);

    const aggregatedQuantities = new Map<string, number>();
    for (const item of parsed.items) {
      aggregatedQuantities.set(
        item.productId,
        (aggregatedQuantities.get(item.productId) ?? 0) + item.quantity
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const store = await tx.store.findFirst();
      if (!store) {
        throw new HttpError(503, 'No retail store location is currently configured.');
      }

      const mathLines: {
        unitPrice: number;
        quantity: number;
        loyaltyPointsPerUnit: number;
      }[] = [];
      const lineItems: { productId: string; quantity: number; unitPrice: number }[] = [];

      for (const [productId, quantity] of aggregatedQuantities.entries()) {
        const product = await tx.product.findUnique({ where: { id: productId } });
        if (!product) {
          throw new HttpError(404, `Product ${productId} could not be found.`);
        }

        const updated = await tx.product.updateMany({
          where: {
            id: product.id,
            stockOnHand: { gte: quantity },
          },
          data: {
            stockOnHand: { decrement: quantity },
            stockAllocated: { increment: quantity },
          },
        });

        if (updated.count !== 1) {
          throw new HttpError(
            409,
            `Only ${product.stockOnHand} unit(s) available for ${product.name}.`
          );
        }

        const unitPrice = roundCurrency(product.price);
        mathLines.push({
          unitPrice,
          quantity,
          loyaltyPointsPerUnit: product.loyaltyPoints,
        });
        lineItems.push({
          productId: product.id,
          quantity,
          unitPrice,
        });
      }

      const totals = calculateOrderTotals(mathLines, {
        discountRate: parsed.applyVipDiscount ? DEFAULT_PROMO_DISCOUNT_RATE : 0,
        fulfillment: parsed.fulfillment,
      });

      const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
      const receiptNo = `HL-${Date.now().toString().slice(-6)}-${suffix}`;

      const created = await tx.posTransaction.create({
        data: {
          receiptNo,
          subtotal: totals.subtotal,
          discount: totals.discount,
          total: totals.total,
          pointsEarned: totals.pointsEarned,
          paymentMethod: parsed.paymentMethod,
          storeId: store.id,
          items: {
            create: lineItems,
          },
        },
        include: { items: true },
      });

      return {
        ...created,
        shippingFee: totals.shippingFee,
        vatIncluded: totals.vatIncluded,
        fulfillment: parsed.fulfillment,
      };
    });
  }
}
