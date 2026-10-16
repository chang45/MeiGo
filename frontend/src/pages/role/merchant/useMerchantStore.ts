import { useEffect, useState } from 'react';
import { fetchMyStore } from '../../../api/merchant';
import type { Merchant } from '../../../types/admin';

export function useMerchantStore() {
  const [store, setStore] = useState<Merchant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchMyStore()
      .then((value) => {
        if (!cancelled) {
          setStore(value);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStore(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { store, setStore, loading };
}
