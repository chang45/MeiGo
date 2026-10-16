import { Spin } from 'antd';
import { Navigate } from 'react-router-dom';
import OrderManageTab from './OrderManageTab';
import { useMerchantStore } from './useMerchantStore';

export default function MerchantOrdersPage() {
  const { store, loading } = useMerchantStore();

  if (loading) {
    return <Spin style={{ display: 'block', marginTop: 48 }} />;
  }
  if (!store || store.status !== 'approved') {
    return <Navigate to="/merchant" replace />;
  }
  return <OrderManageTab />;
}
