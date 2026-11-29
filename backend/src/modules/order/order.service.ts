import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOptionsWhere, In, IsNull, Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { Merchant } from '../merchant/entities/merchant.entity';
import { Product } from '../product/entities/product.entity';
import { distanceInKm } from '../../common/utils/geo';
import { resolveSpotCoordinates } from '../../common/utils/geocode';
import { estimateRouteDistanceKm } from '../../common/utils/route';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { RevenueOverviewDto } from './dto/revenue-overview.dto';
import { OrderItem } from './entities/order-item.entity';
import { Order, OrderStatus } from './entities/order.entity';

const MAX_RIDER_ORDER_DISTANCE_KM = 50;

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'accepted',
  'ready',
  'delivering',
  'completed',
  'cancelled',
];

/**
 * 订单应用服务：商家的接单/出餐与骑手的取货/送达。
 */
@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Merchant)
    private readonly merchantRepository: Repository<Merchant>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly dataSource: DataSource,
  ) {}

  /** 批量补齐商家和骑手位置，再计算订单距离。 */
  private async toResponses(
    orders: Order[],
    riderOverrideId?: number,
    withItems = false,
  ): Promise<OrderResponseDto[]> {
    if (orders.length === 0) {
      return [];
    }

    const merchantIds = [
      ...new Set(orders.map((order) => order.merchantId).filter((id): id is number => id != null)),
    ];
    const riderIds = [
      ...new Set(
        orders
          .map((order) => riderOverrideId ?? order.riderId)
          .filter((id): id is number => id != null),
      ),
    ];

    const [merchants, riders] = await Promise.all([
      merchantIds.length
        ? this.merchantRepository.find({ where: { id: In(merchantIds) } })
        : Promise.resolve([] as Merchant[]),
      riderIds.length
        ? this.userRepository.find({ where: { id: In(riderIds) } })
        : Promise.resolve([] as User[]),
    ]);
    const merchantsById = new Map(merchants.map((merchant) => [merchant.id, merchant]));
    const ridersById = new Map(riders.map((rider) => [rider.id, rider]));

    const itemsByOrderId = new Map<number, OrderItem[]>();
    if (withItems) {
      const items = await this.orderItemRepository.find({
        where: { orderId: In(orders.map((order) => order.id)) },
        order: { id: 'ASC' },
      });
      for (const item of items) {
        const list = itemsByOrderId.get(item.orderId) ?? [];
        list.push(item);
        itemsByOrderId.set(item.orderId, list);
      }
    }

    return orders.map((order) =>
      OrderResponseDto.from(order, {
        merchant: order.merchantId == null ? null : merchantsById.get(order.merchantId),
        rider: ridersById.get(riderOverrideId ?? order.riderId ?? -1),
        items: itemsByOrderId.get(order.id),
      }),
    );
  }

  private async toResponse(order: Order): Promise<OrderResponseDto> {
    const [dto] = await this.toResponses([order]);
    return dto;
  }

  // ---------- 消费者 ----------

  /** 消费者下单：校验收货位置、商品归属和库存，并写入订单明细。 */
  async createConsumerOrder(userId: number, dto: CreateOrderDto): Promise<OrderResponseDto> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const address = dto.address?.trim() || user.address;
    let latitude = dto.latitude ?? user.latitude;
    let longitude = dto.longitude ?? user.longitude;
    const phone = dto.phone?.trim() || user.phone;

    if (!address || latitude == null || longitude == null) {
      const resolved = resolveSpotCoordinates(address);
      if (resolved) {
        latitude = resolved.latitude;
        longitude = resolved.longitude;
      }
    }
    if (!address || latitude == null || longitude == null) {
      throw new BadRequestException('请先设置收货地址和当前位置后再下单');
    }
    if (!phone) {
      throw new BadRequestException('请先填写联系电话后再下单');
    }

    const orderId = await this.dataSource.transaction(async (manager) => {
      const merchant = await manager.getRepository(Merchant).findOneBy({
        id: dto.merchantId,
        status: 'approved',
        isOpen: true,
      });
      if (!merchant) {
        throw new BadRequestException('门店不存在或暂未营业');
      }

      const productIds = [...new Set(dto.items.map((item) => item.productId))];
      const products = await manager.getRepository(Product).find({
        where: { id: In(productIds), merchantId: merchant.id, enabled: true },
      });
      const productsById = new Map(products.map((product) => [product.id, product]));

      let amount = 0;
      const orderItems: OrderItem[] = [];
      for (const item of dto.items) {
        const product = productsById.get(item.productId);
        if (!product) {
          throw new BadRequestException('订单中包含已下架商品，请重新选择');
        }
        // 条件更新保证并发下单时库存不会被扣成负数。
        const [updated] = (await manager.query(
          'UPDATE "product" SET "stock" = "stock" - $1 WHERE "id" = $2 AND "stock" >= $1 RETURNING "id"',
          [item.quantity, product.id],
        )) as [{ id: number }[], number];
        if (updated.length === 0) {
          throw new BadRequestException(`${product.name} 库存不足，请减少数量`);
        }
        amount += product.price * item.quantity;
        orderItems.push(
          manager.getRepository(OrderItem).create({
            orderId: 0,
            productId: product.id,
            productName: product.name,
            price: product.price,
            quantity: item.quantity,
          }),
        );
      }
      const subtotal = Math.round(amount * 100) / 100;
      if (subtotal < merchant.minOrderAmount) {
        throw new BadRequestException(
          `订单金额未达到起送价 ¥${merchant.minOrderAmount.toFixed(2)}，还差 ¥${(merchant.minOrderAmount - subtotal).toFixed(2)}`,
        );
      }
      const routeDistanceKm = estimateRouteDistanceKm(
        distanceInKm(merchant.latitude, merchant.longitude, latitude, longitude),
      );
      const deliveryFee = merchant.deliveryFee;

      const order = manager.getRepository(Order).create({
        orderNo: `MT${Date.now()}${Math.floor(Math.random() * 900 + 100)}`,
        merchantId: merchant.id,
        merchantName: merchant.name,
        customerUserId: user.id,
        customerName: user.nickname ?? user.username,
        customerPhone: phone,
        deliveryAddress: address,
        deliveryLatitude: latitude,
        deliveryLongitude: longitude,
        amount: Math.round((subtotal + deliveryFee) * 100) / 100,
        deliveryFee,
        routeDistanceKm,
        etaMinutes: merchant.deliveryMinutes,
        status: 'pending',
      });
      const savedOrder = await manager.getRepository(Order).save(order);
      for (const item of orderItems) {
        item.orderId = savedOrder.id;
      }
      await manager.getRepository(OrderItem).save(orderItems);
      return savedOrder.id;
    });

    const order = await this.orderRepository.findOneByOrFail({ id: orderId });
    this.logger.log(`消费者 ${userId} 提交订单 ${order.orderNo}`);
    const [result] = await this.toResponses([order], undefined, true);
    return result;
  }

  /** 查询当前消费者的全部订单。 */
  async findConsumerOrders(userId: number): Promise<OrderResponseDto[]> {
    const orders = await this.orderRepository.find({
      where: { customerUserId: userId },
      order: { createTime: 'DESC' },
    });
    return this.toResponses(orders, undefined, true);
  }

  /** 查询当前消费者的单笔订单。 */
  async findConsumerOrder(userId: number, id: number): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findOneBy({ id, customerUserId: userId });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    const [result] = await this.toResponses([order], undefined, true);
    return result;
  }

  /** 消费者取消待接单订单，并恢复商品库存。 */
  async cancelConsumerOrder(userId: number, id: number): Promise<OrderResponseDto> {
    await this.dataSource.transaction(async (manager) => {
      const existing = await manager.getRepository(Order).findOneBy({
        id,
        customerUserId: userId,
      });
      if (!existing) {
        throw new NotFoundException('订单不存在');
      }

      // 条件更新避免重复点击或并发取消时多次归还库存。
      const result = await manager
        .getRepository(Order)
        .createQueryBuilder()
        .update(Order)
        .set({ status: 'cancelled' })
        .where('id = :id AND customer_user_id = :userId AND status = :status', {
          id,
          userId,
          status: 'pending',
        })
        .execute();
      if (!result.affected) {
        throw new BadRequestException('只有待商家接单的订单可以取消');
      }

      const items = await manager.getRepository(OrderItem).find({ where: { orderId: id } });
      for (const item of items) {
        if (item.productId != null) {
          await manager.getRepository(Product).increment({ id: item.productId }, 'stock', item.quantity);
        }
      }
    });

    const order = await this.orderRepository.findOneByOrFail({ id });
    this.logger.log(`消费者 ${userId} 取消订单 ${order.orderNo}`);
    const [result] = await this.toResponses([order], undefined, true);
    return result;
  }

  // ---------- 骑手 ----------

  /** 可抢订单：商家已出餐（ready）且尚未被任何骑手抢走。 */
  async findAvailable(riderId: number): Promise<OrderResponseDto[]> {
    const orders = await this.orderRepository.find({
      where: { status: 'ready', riderId: IsNull() },
      order: { createTime: 'DESC' },
    });
    const nearbyOrders = await this.toResponses(orders, riderId);
    return nearbyOrders.filter(
      (order) =>
        order.riderToCustomerDistanceKm == null ||
        order.riderToCustomerDistanceKm <= MAX_RIDER_ORDER_DISTANCE_KM,
    );
  }

  /** 我配送中的订单：delivering。 */
  async findMine(riderId: number): Promise<OrderResponseDto[]> {
    const orders = await this.orderRepository.find({
      where: { riderId, status: 'delivering' },
      order: { acceptedAt: 'DESC' },
    });
    return this.toResponses(orders);
  }

  /** 我的配送记录：completed。 */
  async findHistory(riderId: number): Promise<OrderResponseDto[]> {
    const orders = await this.orderRepository.find({
      where: { riderId, status: 'completed' },
      order: { deliveredAt: 'DESC' },
    });
    return this.toResponses(orders);
  }

  /** 骑手抢单：ready → delivering，条件更新保证同一订单只被一名骑手抢到。 */
  async accept(id: number, riderId: number): Promise<OrderResponseDto> {
    const result = await this.orderRepository.update(
      { id, status: 'ready', riderId: IsNull() },
      { riderId, status: 'delivering', acceptedAt: new Date() },
    );
    if (!result.affected) {
      const existing = await this.orderRepository.findOneBy({ id });
      if (!existing) {
        throw new NotFoundException('订单不存在');
      }
      throw new ConflictException('订单已被其他骑手抢走或已失效');
    }

    const order = await this.orderRepository.findOneByOrFail({ id });
    this.logger.log(`骑手 ${riderId} 抢单 ${order.orderNo}`);
    return this.toResponse(order);
  }

  /** 骑手送达：delivering → completed。 */
  async deliver(id: number, riderId: number): Promise<OrderResponseDto> {
    const result = await this.orderRepository.update(
      { id, riderId, status: 'delivering' },
      { status: 'completed', deliveredAt: new Date() },
    );
    if (!result.affected) {
      const existing = await this.orderRepository.findOneBy({ id });
      if (!existing) {
        throw new NotFoundException('订单不存在');
      }
      if (existing.riderId !== riderId) {
        throw new ForbiddenException('这不是你的订单');
      }
      throw new BadRequestException('订单状态不允许此操作');
    }

    const order = await this.orderRepository.findOneByOrFail({ id });
    return this.toResponse(order);
  }

  // ---------- 商家 ----------

  /** 本店订单列表，可按状态过滤。 */
  async findStoreOrders(merchantId: number, status?: string): Promise<OrderResponseDto[]> {
    const where: FindOptionsWhere<Order> = { merchantId };
    if (status) {
      if (!ORDER_STATUSES.includes(status as OrderStatus)) {
        throw new BadRequestException('订单状态不合法');
      }
      where.status = status as OrderStatus;
    }
    const orders = await this.orderRepository.find({
      where,
      order: { createTime: 'DESC' },
    });
    return this.toResponses(orders);
  }

  /** 商家接单：pending → accepted。 */
  async confirmOrder(merchantId: number, id: number): Promise<OrderResponseDto> {
    const result = await this.orderRepository.update(
      { id, merchantId, status: 'pending' },
      { status: 'accepted' },
    );
    if (!result.affected) {
      const existing = await this.orderRepository.findOneBy({ id });
      if (!existing) {
        throw new NotFoundException('订单不存在');
      }
      if (existing.merchantId !== merchantId) {
        throw new ForbiddenException('这不是你店铺的订单');
      }
      throw new BadRequestException('订单状态不允许此操作');
    }

    const order = await this.orderRepository.findOneByOrFail({ id });
    return this.toResponse(order);
  }

  /** 商家出餐：accepted → ready。 */
  async markReady(merchantId: number, id: number): Promise<OrderResponseDto> {
    const result = await this.orderRepository.update(
      { id, merchantId, status: 'accepted' },
      { status: 'ready' },
    );
    if (!result.affected) {
      const existing = await this.orderRepository.findOneBy({ id });
      if (!existing) {
        throw new NotFoundException('订单不存在');
      }
      if (existing.merchantId !== merchantId) {
        throw new ForbiddenException('这不是你店铺的订单');
      }
      throw new BadRequestException('订单状态不允许此操作');
    }

    const order = await this.orderRepository.findOneByOrFail({ id });
    return this.toResponse(order);
  }

  /** 商家今日营收：今日完成订单金额、今日订单数、今日完成数。 */
  async getRevenueOverview(merchantId: number): Promise<RevenueOverviewDto> {
    // 数据库时间字段按 UTC 保存，统计口径统一换算为北京时间。
    const rows = (await this.orderRepository.query(
      `SELECT
         COALESCE(SUM(CASE WHEN status = 'completed'
           AND (delivered_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Shanghai')::date
             = (now() AT TIME ZONE 'Asia/Shanghai')::date
           THEN amount ELSE 0 END), 0)::float AS "todayRevenue",
         COUNT(*) FILTER (
           WHERE (create_time AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Shanghai')::date
             = (now() AT TIME ZONE 'Asia/Shanghai')::date
         )::int AS "todayOrders",
         COUNT(*) FILTER (
           WHERE status = 'completed'
             AND (delivered_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Shanghai')::date
               = (now() AT TIME ZONE 'Asia/Shanghai')::date
         )::int AS "todayCompleted"
       FROM orders
       WHERE merchant_id = $1`,
      [merchantId],
    )) as RevenueOverviewDto[];
    return rows[0];
  }
}
