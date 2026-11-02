export interface StoreSummary {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  score: number;
  tags: string[];
  emoji: string | null;
  address: string;
  campus: string | null;
  isOpen: boolean;
  deliveryMinutes: number;
  distanceKm: number | null;
  minPrice: number | null;
  productCount: number;
  minOrderAmount: number;
  deliveryFee: number;
  routeDistanceKm: number | null;
  recommendedItems: { id: number; name: string; price: number }[];
}

export interface NearbyStores {
  items: StoreSummary[];
  radiusKm: number;
}

export interface StoreProduct {
  id: number;
  name: string;
  price: number;
  description: string | null;
  category: string | null;
  stock: number;
}

export interface StoreDetail {
  store: StoreSummary;
  products: StoreProduct[];
}
