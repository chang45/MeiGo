export type MerchantStatus = 'pending' | 'approved' | 'rejected';

export type RiderStatus = 'pending' | 'approved' | 'rejected';

export interface Rider {
  id: number;
  username: string;
  nickname: string;
  role: 'rider';
  phone: string | null;
  status: RiderStatus;
  rejectReason: string | null;
  createTime: string;
  updateTime: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string | null;
  sort: number;
  enabled: boolean;
  createTime: string;
  updateTime: string;
}

export interface Merchant {
  id: number;
  name: string;
  contactName: string;
  phone: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  campus: string | null;
  description: string | null;
  status: MerchantStatus;
  isOpen: boolean;
  rejectReason: string | null;
  reviewedAt: string | null;
  createTime: string;
  updateTime: string;
}

export interface Product {
  id: number;
  merchantId: number;
  name: string;
  price: number;
  description: string | null;
  category: string | null;
  stock: number;
  enabled: boolean;
  createTime: string;
  updateTime: string;
}

export interface StatisticsOverview {
  totalMerchants: number;
  pendingMerchants: number;
  approvedMerchants: number;
  rejectedMerchants: number;
  totalCategories: number;
  enabledCategories: number;
  totalRiders: number;
  pendingRiders: number;
}

export interface RevenueOverview {
  todayRevenue: number;
  todayOrders: number;
  todayCompleted: number;
}
