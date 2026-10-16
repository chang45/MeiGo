import { Spin } from 'antd';
import { Navigate } from 'react-router-dom';
import StoreManageTab from './StoreManageTab';
import { useMerchantStore } from './useMerchantStore';

export default function MerchantStorePage() {
  const { store, setStore, loading } = useMerchantStore();

  if (loading) {
    return <Spin style={{ display: 'block', marginTop: 48 }} />;
  }
  if (!store || store.status !== 'approved') {
    return <Navigate to="/merchant" replace />;
  }
  return <StoreManageTab store={store} onUpdated={setStore} />;
}
