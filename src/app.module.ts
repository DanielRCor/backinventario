import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { UnitsOfMeasureModule } from './modules/units-of-measure/units-of-measure.module';
import { ProductsModule } from './modules/products/products.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { CustomersModule } from './modules/customers/customers.module';
import { WarehousesModule } from './modules/warehouses/warehouses.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { PurchaseOrdersModule } from './modules/purchase-orders/purchase-orders.module';
import { GoodsReceiptsModule } from './modules/goods-receipts/goods-receipts.module';
import { InvoicesModule } from './modules/invoices/invoices.module';
import { DispatchesModule } from './modules/dispatches/dispatches.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    CategoriesModule,
    UnitsOfMeasureModule,
    ProductsModule,
    SuppliersModule,
    CustomersModule,
    WarehousesModule,
    DashboardModule,
    PurchaseOrdersModule,
    GoodsReceiptsModule,
    InvoicesModule,
    DispatchesModule,
  ],
})
export class AppModule {}
