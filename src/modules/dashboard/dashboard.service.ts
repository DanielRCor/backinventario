import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [totalProducts, totalSuppliers, totalCustomers, totalWarehouses] =
      await Promise.all([
        this.prisma.product.count({ where: { deletedAt: null } }),
        this.prisma.supplier.count({ where: { deletedAt: null } }),
        this.prisma.customer.count({ where: { deletedAt: null } }),
        this.prisma.warehouse.count(),
      ]);

    return {
      totalProducts,
      totalSuppliers,
      totalCustomers,
      totalWarehouses,
    };
  }
}
