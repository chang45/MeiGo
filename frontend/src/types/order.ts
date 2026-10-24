export type OrderStatus = 'pending' | 'accepted' | 'ready' | 'delivering' | 'completed';

export interface Order {
  id: number;
  orderNo: string;
  merchantName: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryLatitude: number | null;
  deliveryLongitude: number | null;
  city: string | null;
  merchantToCustomerDistanceKm: number | null;
  riderToCustomerDistanceKm: number | null;
  riderToMerchantDistanceKm: number | null;
  status: OrderStatus;
  createTime: string;
  acceptedAt: string | null;
  deliveredAt: string | null;
  amount?: number;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  price: number;
  quantity: number;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: '待商家接单',
  accepted: '备餐中',
  ready: '待骑手取货',
  delivering: '配送中',
  completed: '已送达',
};
