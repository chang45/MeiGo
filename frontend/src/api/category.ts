import http, { type ApiEnvelope, unwrap } from './http';

export interface StoreCategory {
  id: number;
  name: string;
  icon: string | null;
  sort: number;
  enabled: boolean;
}

export function fetchStoreCategories(): Promise<StoreCategory[]> {
  return http.get<ApiEnvelope<StoreCategory[]>>('/categories').then(unwrap);
}
