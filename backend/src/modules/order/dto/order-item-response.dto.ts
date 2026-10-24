import { ApiProperty } from '@nestjs/swagger';
import { OrderItem } from '../entities/order-item.entity';

/** 订单明细响应。 */
export class OrderItemResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty({ nullable: true })
  productId!: number | null;

  @ApiProperty()
  productName!: string;

  @ApiProperty()
  price!: number;

  @ApiProperty()
  quantity!: number;

  static from(entity: OrderItem): OrderItemResponseDto {
    const dto = new OrderItemResponseDto();
    dto.id = entity.id;
    dto.productId = entity.productId;
    dto.productName = entity.productName;
    dto.price = entity.price;
    dto.quantity = entity.quantity;
    return dto;
  }
}
