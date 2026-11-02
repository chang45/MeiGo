import { createConsumerOrder } from '../api/store';
import { fullAddress, type SavedLocation } from '../store/location';
import type { Order } from '../types/order';

/** 用上一笔订单的商品再次下单，需要当前已设置收货位置。 */
export async function reorderOrder(order: Order, location: SavedLocation | null): Promise<void> {
  const items = (order.items ?? [])
    .filter((item) => item.productId != null)
    .map((item) => ({ productId: item.productId as number, quantity: item.quantity }));
  if (items.length === 0) {
    throw new Error('该订单没有可再次购买的商品');
  }
  if (order.merchantId == null) {
    throw new Error('订单缺少门店信息，无法再来一单');
  }
  if (!location) {
    throw new Error('请先设置收货位置');
  }
  if (!order.customerPhone) {
    throw new Error('请先补充联系电话');
  }
  await createConsumerOrder({
    merchantId: order.merchantId,
    address: fullAddress(location),
    latitude: location.latitude,
    longitude: location.longitude,
    phone: order.customerPhone,
    items,
  });
}
