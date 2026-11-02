import { ApiProperty } from '@nestjs/swagger';
import { detectCampus } from '../../../common/utils/campus';
import { distanceInKm, roundDistance } from '../../../common/utils/geo';
import { User } from '../../auth/entities/user.entity';
import { Merchant } from '../../merchant/entities/merchant.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Order, OrderStatus } from '../entities/order.entity';
import { OrderItemResponseDto } from './order-item-response.dto';

interface OrderDistanceContext {
  merchant?: Merchant | null;
  rider?: User | null;
  items?: OrderItem[];
}

/**
 * 订单响应 DTO。
 */
export class OrderResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  orderNo!: string;

  @ApiProperty()
  merchantName!: string;

  @ApiProperty({ nullable: true })
  merchantId!: number | null;

  @ApiProperty()
  customerName!: string;

  @ApiProperty()
  customerPhone!: string;

  @ApiProperty()
  deliveryAddress!: string;

  @ApiProperty({ nullable: true })
  deliveryLatitude!: number | null;

  @ApiProperty({ nullable: true })
  deliveryLongitude!: number | null;

  @ApiProperty({ nullable: true })
  campus!: string | null;

  @ApiProperty({ nullable: true, description: '商家到顾客的直线距离（公里）' })
  merchantToCustomerDistanceKm!: number | null;

  @ApiProperty({ nullable: true, description: '骑手到顾客的直线距离（公里）' })
  riderToCustomerDistanceKm!: number | null;

  @ApiProperty({ nullable: true, description: '骑手到商家的直线距离（公里）' })
  riderToMerchantDistanceKm!: number | null;

  @ApiProperty()
  amount!: number;

  @ApiProperty({ description: '商品小计（元）' })
  subtotal!: number;

  @ApiProperty({ description: '配送费（元）' })
  deliveryFee!: number;

  @ApiProperty({ nullable: true, description: '估算配送路线距离（公里）' })
  routeDistanceKm!: number | null;

  @ApiProperty({ nullable: true, description: '预计送达时长（分钟）' })
  etaMinutes!: number | null;

  @ApiProperty()
  status!: OrderStatus;

  @ApiProperty()
  createTime!: Date;

  @ApiProperty({ nullable: true })
  acceptedAt!: Date | null;

  @ApiProperty({ nullable: true })
  deliveredAt!: Date | null;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items!: OrderItemResponseDto[];

  static from(entity: Order, context: OrderDistanceContext = {}): OrderResponseDto {
    const dto = new OrderResponseDto();
    dto.id = entity.id;
    dto.orderNo = entity.orderNo;
    dto.merchantName = entity.merchantName;
    dto.merchantId = entity.merchantId;
    dto.customerName = entity.customerName;
    dto.customerPhone = entity.customerPhone;
    dto.deliveryAddress = entity.deliveryAddress;
    dto.deliveryLatitude = entity.deliveryLatitude;
    dto.deliveryLongitude = entity.deliveryLongitude;
    dto.campus = detectCampus(entity.deliveryAddress);
    dto.merchantToCustomerDistanceKm = roundDistance(
      distanceInKm(
        context.merchant?.latitude,
        context.merchant?.longitude,
        entity.deliveryLatitude,
        entity.deliveryLongitude,
      ),
    );
    dto.riderToCustomerDistanceKm = roundDistance(
      distanceInKm(
        context.rider?.latitude,
        context.rider?.longitude,
        entity.deliveryLatitude,
        entity.deliveryLongitude,
      ),
    );
    dto.riderToMerchantDistanceKm = roundDistance(
      distanceInKm(
        context.rider?.latitude,
        context.rider?.longitude,
        context.merchant?.latitude,
        context.merchant?.longitude,
      ),
    );
    dto.amount = entity.amount;
    dto.subtotal = Math.round((entity.amount - entity.deliveryFee) * 100) / 100;
    dto.deliveryFee = entity.deliveryFee;
    dto.routeDistanceKm = entity.routeDistanceKm;
    dto.etaMinutes = entity.etaMinutes;
    dto.status = entity.status;
    dto.createTime = entity.createTime;
    dto.acceptedAt = entity.acceptedAt;
    dto.deliveredAt = entity.deliveredAt;
    dto.items = (context.items ?? []).map(OrderItemResponseDto.from);
    return dto;
  }
}
