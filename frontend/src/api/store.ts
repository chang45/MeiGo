import http, { type ApiEnvelope, unwrap } from './http';
import type { NearbyStores, StoreDetail } from '../types/store';
import type { Order } from '../types/order';

export function fetchNearbyStores(params: {
  latitude?: number;
  longitude?: number;
  category?: string;
  keyword?: string;
}): Promise<NearbyStores> {
  return http.get<ApiEnvelope<NearbyStores>>('/stores/nearby', { params }).then(unwrap);
}

export function fetchStoreDetail(
  id: number,
  location?: { latitude?: number; longitude?: number },
): Promise<StoreDetail> {
  return http
    .get<ApiEnvelope<StoreDetail>>(`/stores/${id}`, { params: location })
    .then(unwrap);
}

export function createConsumerOrder(body: {
  merchantId: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  items: { productId: number; quantity: number }[];
}): Promise<Order> {
  return http.post<ApiEnvelope<Order>>('/orders', body).then(unwrap);
}

export function fetchMyOrders(): Promise<Order[]> {
  return http.get<ApiEnvelope<Order[]>>('/orders').then(unwrap);
}

export function fetchOrderDetail(id: number): Promise<Order> {
  return http.get<ApiEnvelope<Order>>(`/orders/${id}`).then(unwrap);
}

export function cancelConsumerOrder(id: number): Promise<Order> {
  return http.post<ApiEnvelope<Order>>(`/orders/${id}/cancel`).then(unwrap);
}
