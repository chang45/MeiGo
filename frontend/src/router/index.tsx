import { Route, Routes } from 'react-router-dom';
import StoreLayout from '../layouts/StoreLayout';
import ConsoleLayout from '../layouts/ConsoleLayout';
import HomePage from '../pages/HomePage';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Forbidden from '../pages/Forbidden';
import NotFound from '../pages/NotFound';
import ConsumerHome from '../pages/role/ConsumerHome';
import ConsumerOrdersPage from '../pages/role/ConsumerOrdersPage';
import ConsumerOrderDetailPage from '../pages/role/ConsumerOrderDetailPage';
import ConsumerAddressPage from '../pages/role/ConsumerAddressPage';
import ProfilePage from '../pages/role/ProfilePage';
import StoreDetailPage from '../pages/StoreDetail';
import MerchantHome from '../pages/role/MerchantHome';
import MerchantStorePage from '../pages/role/merchant/MerchantStorePage';
import MerchantProductsPage from '../pages/role/merchant/MerchantProductsPage';
import MerchantOrdersPage from '../pages/role/merchant/MerchantOrdersPage';
import MerchantRevenuePage from '../pages/role/merchant/MerchantRevenuePage';
import RiderHome from '../pages/role/RiderHome';
import RiderAvailablePage from '../pages/role/rider/RiderAvailablePage';
import RiderDeliveringPage from '../pages/role/rider/RiderDeliveringPage';
import RiderHistoryPage from '../pages/role/rider/RiderHistoryPage';
import AdminHome from '../pages/role/AdminHome';
import MerchantReview from '../pages/role/MerchantReview';
import RiderReview from '../pages/role/RiderReview';
import CategoryManage from '../pages/role/CategoryManage';
import PlatformStats from '../pages/role/PlatformStats';
import { GuestOnly, RequireAuth } from './RequireAuth';

export default function AppRouter() {
  return (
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
  );
}
