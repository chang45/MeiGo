export interface StoreSummary {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  score: number;
  tags: string[];
  emoji: string | null;
  address: string;
  city: string | null;
  isOpen: boolean;
  deliveryMinutes: number;
  distanceKm: number | null;
  minPrice: number | null;
  productCount: number;
  recommendedItems: { id: number; name: string; price: number }[];
}

export interface NearbyStores {
  items: StoreSummary[];
  isFallback: boolean;
  fallbackCity: string | null;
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
