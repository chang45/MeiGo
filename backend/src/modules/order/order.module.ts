import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { MerchantModule } from '../merchant/merchant.module';
import { Order } from './entities/order.entity';
import { MerchantOrderController } from './merchant-order.controller';
import { MerchantRevenueController } from './merchant-revenue.controller';
import { OrderService } from './order.service';
import { RiderOrderController } from './rider-order.controller';

/**
 * 订单业务模块。
 */
@Module({
  imports: [TypeOrmModule.forFeature([Order]), AuthModule, MerchantModule],
  controllers: [RiderOrderController, MerchantOrderController, MerchantRevenueController],
  providers: [OrderService],
})
export class OrderModule {}
