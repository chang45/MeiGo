import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { User } from '../auth/entities/user.entity';
import { Merchant } from '../merchant/entities/merchant.entity';
import { MerchantModule } from '../merchant/merchant.module';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { ConsumerOrderController } from './consumer-order.controller';
import { MerchantOrderController } from './merchant-order.controller';
import { MerchantRevenueController } from './merchant-revenue.controller';
import { OrderService } from './order.service';
import { RiderOrderController } from './rider-order.controller';

/**
 * 订单业务模块。
 */
@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, Merchant, User]), AuthModule, MerchantModule],
  controllers: [RiderOrderController, MerchantOrderController, MerchantRevenueController, ConsumerOrderController],
  providers: [OrderService],
})
export class OrderModule {}
