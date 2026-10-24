import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedLocation {
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  source: 'gps' | 'manual';
  updatedAt: string;
}

interface LocationState {
  location: SavedLocation | null;
  setLocation: (location: Omit<SavedLocation, 'updatedAt'>) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      location: null,
      setLocation(location) {
        set({ location: { ...location, updatedAt: new Date().toISOString() } });
      },
      clearLocation() {
        set({ location: null });
      },
    }),
    { name: 'meigo-location' },
  ),
);
