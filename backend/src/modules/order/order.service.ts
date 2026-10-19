import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, IsNull, Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { Merchant } from '../merchant/entities/merchant.entity';
import { OrderResponseDto } from './dto/order-response.dto';
import { RevenueOverviewDto } from './dto/revenue-overview.dto';
import { Order, OrderStatus } from './entities/order.entity';

const MAX_RIDER_ORDER_DISTANCE_KM = 50;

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
  ) {}

  /** 批量补齐商家和骑手位置，再计算订单距离。 */
  private async toResponses(
    orders: Order[],
    riderOverrideId?: number,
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

    return orders.map((order) =>
      OrderResponseDto.from(order, {
        merchant: order.merchantId == null ? null : merchantsById.get(order.merchantId),
        rider: ridersById.get(riderOverrideId ?? order.riderId ?? -1),
      }),
    );
  }

  private async toResponse(order: Order): Promise<OrderResponseDto> {
    const [dto] = await this.toResponses([order]);
    return dto;
  }

  // ---------- 骑手 ----------

  /** 待取货订单：商家已出餐（ready）且尚未被任何骑手领取。 */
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

  /** 骑手取货：ready → delivering，条件更新保证同一订单只被一名骑手领取。 */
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
      throw new ConflictException('订单已被其他骑手取货或已失效');
    }

    const order = await this.orderRepository.findOneByOrFail({ id });
    this.logger.log(`骑手 ${riderId} 取货配送 ${order.orderNo}`);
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
    const rows = (await this.orderRepository.query(
      `SELECT
         COALESCE(SUM(CASE WHEN status = 'completed' AND delivered_at::date = CURRENT_DATE THEN amount ELSE 0 END), 0)::float AS "todayRevenue",
         COUNT(*) FILTER (WHERE create_time::date = CURRENT_DATE)::int AS "todayOrders",
         COUNT(*) FILTER (WHERE status = 'completed' AND delivered_at::date = CURRENT_DATE)::int AS "todayCompleted"
       FROM orders
       WHERE merchant_id = $1`,
      [merchantId],
    )) as RevenueOverviewDto[];
    return rows[0];
  }
}
