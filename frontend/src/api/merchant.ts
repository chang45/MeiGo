import http, { type ApiEnvelope, unwrap } from './http';
import type { Merchant, Product, RevenueOverview } from '../types/admin';
import type { Order, OrderStatus } from '../types/order';

export { errorMessage } from './http';

export function applyMerchant(body: {
  name: string;
  contactName: string;
  phone: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  description?: string;
}): Promise<Merchant> {
  return http.post<ApiEnvelope<Merchant>>('/merchants/apply', body).then(unwrap);
}

export function fetchMyStore(): Promise<Merchant | null> {
  return http.get<ApiEnvelope<Merchant | null>>('/merchants/me').then(unwrap);
}

export function updateStore(body: {
  name?: string;
  contactName?: string;
  phone?: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  description?: string;
  isOpen?: boolean;
}): Promise<Merchant> {
  return http.patch<ApiEnvelope<Merchant>>('/merchants/me', body).then(unwrap);
}

export function fetchProducts(): Promise<Product[]> {
  return http.get<ApiEnvelope<Product[]>>('/merchants/products').then(unwrap);
}

export interface ProductInput {
  name: string;
  price: number;
  category?: string;
  description?: string;
  stock?: number;
  enabled?: boolean;
}

export function createProduct(body: ProductInput): Promise<Product> {
  return http.post<ApiEnvelope<Product>>('/merchants/products', body).then(unwrap);
}

export function updateProduct(id: number, body: Partial<ProductInput>): Promise<Product> {
  return http.patch<ApiEnvelope<Product>>(`/merchants/products/${id}`, body).then(unwrap);
}

export function deleteProduct(id: number): Promise<void> {
  return http.delete<ApiEnvelope<null>>(`/merchants/products/${id}`).then(() => undefined);
}

export function fetchStoreOrders(status?: OrderStatus): Promise<Order[]> {
  return http
    .get<ApiEnvelope<Order[]>>('/merchants/orders', status ? { params: { status } } : undefined)
    .then(unwrap);
}

export function confirmMerchantOrder(id: number): Promise<Order> {
  return http.post<ApiEnvelope<Order>>(`/merchants/orders/${id}/accept`).then(unwrap);
}

export function markOrderReady(id: number): Promise<Order> {
  return http.post<ApiEnvelope<Order>>(`/merchants/orders/${id}/ready`).then(unwrap);
}

export function fetchRevenueOverview(): Promise<RevenueOverview> {
  return http.get<ApiEnvelope<RevenueOverview>>('/merchants/revenue/overview').then(unwrap);
}
