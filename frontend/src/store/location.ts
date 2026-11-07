import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { updateAddress } from '../api/auth';
import { useAuthStore } from './auth';
import type { User } from '../types/auth';
import { CAMPUS_NAME, CAMPUS_SPOTS, nearestSpot } from '../utils/geo';

export interface SavedLocation {
  campus: string;
  spot: string;
  detail: string;
  latitude: number;
  longitude: number;
  source: 'gps' | 'manual';
  updatedAt: string;
}

/** 把校园位置拼成完整收货地址。 */
export function fullAddress(location: Pick<SavedLocation, 'campus' | 'spot' | 'detail'>): string {
  return `${location.campus}${location.spot}${location.detail ? ` ${location.detail}` : ''}`;
}

/** 从消费者账号资料还原收货位置；位置是每个消费者自己的属性。 */
export function locationFromUser(user: User | null | undefined): SavedLocation | null {
  if (!user || user.role !== 'consumer') {
    return null;
  }
  if (user.latitude == null || user.longitude == null) {
    return null;
  }

  const rawAddress = user.address?.trim() ?? '';
  const rest = rawAddress.startsWith(CAMPUS_NAME)
    ? rawAddress.slice(CAMPUS_NAME.length).trim()
    : rawAddress;

  let spot = '';
  let detail = '';
  const spaceIndex = rest.indexOf(' ');
  if (spaceIndex > 0) {
    spot = rest.slice(0, spaceIndex).trim();
    detail = rest.slice(spaceIndex).trim();
  } else {
    spot = rest;
  }

  if (!spot || !CAMPUS_SPOTS[spot]) {
    spot = nearestSpot(user.latitude, user.longitude).spot;
    detail = rest;
  }

  return {
    campus: CAMPUS_NAME,
    spot,
    detail,
    latitude: user.latitude,
    longitude: user.longitude,
    source: 'manual',
    updatedAt: '',
  };
}

interface GuestLocationState {
  guestLocation: SavedLocation | null;
  setGuestLocation: (location: SavedLocation) => void;
}

/** 未登录游客的本地临时位置；登录用户一律读取自己账号的位置。 */
const useGuestLocationStore = create<GuestLocationState>()(
  persist(
    (set) => ({
      guestLocation: null,
      setGuestLocation(location) {
        set({ guestLocation: location });
      },
    }),
    { name: 'meigo-guest-location-v3' },
  ),
);

/** 当前生效的收货位置与保存方法。 */
export function useActiveLocation() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const guestLocation = useGuestLocationStore((state) => state.guestLocation);
  const setGuestLocation = useGuestLocationStore((state) => state.setGuestLocation);

  const location = user ? locationFromUser(user) : guestLocation;

  async function setLocation(next: Omit<SavedLocation, 'updatedAt'>): Promise<void> {
    const saved: SavedLocation = { ...next, updatedAt: new Date().toISOString() };
    if (user) {
      if (user.role !== 'consumer') {
        throw new Error('只有消费者账号需要设置收货位置');
      }
      const updated = await updateAddress({
        address: fullAddress(saved),
        latitude: saved.latitude,
        longitude: saved.longitude,
      });
      setUser(updated);
      return;
    }
    setGuestLocation(saved);
  }

  return { location, setLocation };
}
