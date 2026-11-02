import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { nullableFloatTransformer } from '../../../common/utils/geo';

export type OrderStatus = 'pending' | 'accepted' | 'ready' | 'delivering' | 'completed' | 'cancelled';

/**
 * 订单领域实体，与表 orders 对应。
 * 状态机：pending（待商家接单）→ accepted（备餐中）→ ready（待骑手取货）→ delivering（配送中）→ completed（已送达）。
 */
@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'order_no', type: 'varchar', length: 32, unique: true })
  orderNo!: string;

  @Column({ name: 'merchant_id', type: 'int', nullable: true })
  merchantId!: number | null;

  @Column({ name: 'merchant_name', type: 'varchar', length: 100 })
  merchantName!: string;

  @Column({ name: 'customer_user_id', type: 'int', nullable: true })
  customerUserId!: number | null;

  @Column({ name: 'customer_name', type: 'varchar', length: 50 })
  customerName!: string;

  @Column({ name: 'customer_phone', type: 'varchar', length: 20 })
  customerPhone!: string;

  @Column({ name: 'delivery_address', type: 'varchar', length: 200 })
  deliveryAddress!: string;

  @Column({
    name: 'delivery_latitude',
    type: 'numeric',
    precision: 9,
    scale: 6,
    nullable: true,
    transformer: nullableFloatTransformer,
  })
  deliveryLatitude!: number | null;

  @Column({
    name: 'delivery_longitude',
    type: 'numeric',
    precision: 9,
    scale: 6,
    nullable: true,
    transformer: nullableFloatTransformer,
  })
  deliveryLongitude!: number | null;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  amount!: number;

  @Column({
    name: 'delivery_fee',
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  deliveryFee!: number;

  @Column({
    name: 'route_distance_km',
    type: 'numeric',
    precision: 6,
    scale: 2,
    nullable: true,
    transformer: nullableFloatTransformer,
  })
  routeDistanceKm!: number | null;

  @Column({ name: 'eta_minutes', type: 'int', nullable: true })
  etaMinutes!: number | null;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status!: OrderStatus;

  @Column({ name: 'rider_id', type: 'int', nullable: true })
  riderId!: number | null;

  @Column({ name: 'accepted_at', type: 'timestamp', nullable: true })
  acceptedAt!: Date | null;

  @Column({ name: 'delivered_at', type: 'timestamp', nullable: true })
  deliveredAt!: Date | null;

  @CreateDateColumn({ name: 'create_time' })
  createTime!: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime!: Date;
}
