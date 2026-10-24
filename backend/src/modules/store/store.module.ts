import { Module } from '@nestjs/common';
import { MerchantModule } from '../merchant/merchant.module';
import { ProductModule } from '../product/product.module';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';

/**
 * 消费者门店浏览模块。
 */
@Module({
  imports: [MerchantModule, ProductModule],
  controllers: [StoreController],
  providers: [StoreService],
})
export class StoreModule {}
