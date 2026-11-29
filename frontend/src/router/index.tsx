import { lazy, Suspense } from 'react';
import { Spin } from 'antd';
import { Route, Routes } from 'react-router-dom';
import StoreLayout from '../layouts/StoreLayout';
import ConsoleLayout from '../layouts/ConsoleLayout';
import HomePage from '../pages/HomePage';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Forbidden from '../pages/Forbidden';
import NotFound from '../pages/NotFound';
import { GuestOnly, RequireAuth } from './RequireAuth';

// 各角色页面按需加载，避免首页一次下载全部后台代码。
const StoreDetailPage = lazy(() => import('../pages/StoreDetail'));
const ConsumerHome = lazy(() => import('../pages/role/ConsumerHome'));
const ConsumerOrdersPage = lazy(() => import('../pages/role/ConsumerOrdersPage'));
const ConsumerOrderDetailPage = lazy(() => import('../pages/role/ConsumerOrderDetailPage'));
const ConsumerAddressPage = lazy(() => import('../pages/role/ConsumerAddressPage'));
const ProfilePage = lazy(() => import('../pages/role/ProfilePage'));
const MerchantHome = lazy(() => import('../pages/role/MerchantHome'));
const MerchantStorePage = lazy(() => import('../pages/role/merchant/MerchantStorePage'));
const MerchantProductsPage = lazy(() => import('../pages/role/merchant/MerchantProductsPage'));
const MerchantOrdersPage = lazy(() => import('../pages/role/merchant/MerchantOrdersPage'));
const MerchantRevenuePage = lazy(() => import('../pages/role/merchant/MerchantRevenuePage'));
const RiderHome = lazy(() => import('../pages/role/RiderHome'));
const RiderAvailablePage = lazy(() => import('../pages/role/rider/RiderAvailablePage'));
const RiderDeliveringPage = lazy(() => import('../pages/role/rider/RiderDeliveringPage'));
const RiderHistoryPage = lazy(() => import('../pages/role/rider/RiderHistoryPage'));
const AdminHome = lazy(() => import('../pages/role/AdminHome'));
const MerchantReview = lazy(() => import('../pages/role/MerchantReview'));
const RiderReview = lazy(() => import('../pages/role/RiderReview'));
const CategoryManage = lazy(() => import('../pages/role/CategoryManage'));
const PlatformStats = lazy(() => import('../pages/role/PlatformStats'));

function RouteLoading() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
      <Spin size="large" />
    </div>
  );
}

export default function AppRouter() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
      <Route element={<StoreLayout />}>
        <Route index element={<HomePage />} />
        <Route path="store/:id" element={<StoreDetailPage />} />
      </Route>

      <Route element={<GuestOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<RequireAuth roles={['consumer']} />}>
        <Route element={<ConsoleLayout />}>
          <Route path="consumer" element={<ConsumerHome />} />
          <Route path="consumer/orders" element={<ConsumerOrdersPage />} />
          <Route path="consumer/orders/:id" element={<ConsumerOrderDetailPage />} />
          <Route path="consumer/address" element={<ConsumerAddressPage />} />
          <Route path="consumer/profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route element={<RequireAuth roles={['merchant']} />}>
        <Route element={<ConsoleLayout />}>
          <Route path="merchant" element={<MerchantHome />} />
          <Route path="merchant/store" element={<MerchantStorePage />} />
          <Route path="merchant/products" element={<MerchantProductsPage />} />
          <Route path="merchant/orders" element={<MerchantOrdersPage />} />
          <Route path="merchant/revenue" element={<MerchantRevenuePage />} />
          <Route path="merchant/profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route element={<RequireAuth roles={['rider']} />}>
        <Route element={<ConsoleLayout />}>
          <Route path="rider" element={<RiderHome />} />
          <Route path="rider/available" element={<RiderAvailablePage />} />
          <Route path="rider/delivering" element={<RiderDeliveringPage />} />
          <Route path="rider/history" element={<RiderHistoryPage />} />
          <Route path="rider/profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route element={<RequireAuth roles={['admin']} />}>
        <Route path="admin" element={<ConsoleLayout />}>
          <Route index element={<AdminHome />} />
          <Route path="merchants" element={<MerchantReview />} />
          <Route path="riders" element={<RiderReview />} />
          <Route path="categories" element={<CategoryManage />} />
          <Route path="statistics" element={<PlatformStats />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="/403" element={<Forbidden />} />
      <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
