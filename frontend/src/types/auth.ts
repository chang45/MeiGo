export type Role = 'consumer' | 'merchant' | 'rider' | 'admin';

export type SelfRegisterRole = Exclude<Role, 'admin'>;

export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: number;
  username: string;
  nickname: string;
  role: Role;
  status?: UserStatus;
  rejectReason?: string | null;
  phone?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface StoredUser extends User {
  password: string;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  password: string;
  nickname?: string;
  role: SelfRegisterRole;
}

export interface AuthResult {
  user: User;
  token: string | null;
}

export const ROLE_LABELS: Record<Role, string> = {
  consumer: '消费者',
  merchant: '商家',
  rider: '骑手',
  admin: '平台管理员',
};

export const ROLE_HOME: Record<Role, string> = {
  consumer: '/',
  merchant: '/merchant',
  rider: '/rider',
  admin: '/admin',
};
