import { useEffect, useState } from 'react';
import { Avatar, Button, Layout, Menu, Space, Tag, Typography } from 'antd';
import type { MenuProps } from 'antd';
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  CarOutlined,
  CheckCircleOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  IdcardOutlined,
  InboxOutlined,
  LogoutOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { fetchMyStore } from '../api/merchant';
import { ROLE_LABELS, type Role } from '../types/auth';
import { useAuthStore } from '../store/auth';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const workspaceMenus: Record<Role, MenuProps['items']> = {
  consumer: [
    { key: '/consumer', label: '个人中心', icon: <UserOutlined /> },
    { key: '/consumer/orders', label: '我的订单', icon: <ShoppingCartOutlined /> },
    { key: '/consumer/address', label: '收货地址', icon: <EnvironmentOutlined /> },
    { key: '/consumer/profile', label: '个人资料', icon: <IdcardOutlined /> },
  ],
  merchant: [],
  rider: [
    { key: '/rider/available', label: '抢单大厅', icon: <InboxOutlined /> },
    { key: '/rider/delivering', label: '我的配送', icon: <CarOutlined /> },
    { key: '/rider/history', label: '配送记录', icon: <CheckCircleOutlined /> },
    { key: '/rider/profile', label: '个人资料', icon: <IdcardOutlined /> },
  ],
  admin: [
    { key: '/admin', label: '数据看板' },
    { key: '/admin/merchants', label: '商家审核' },
    { key: '/admin/riders', label: '骑手审核' },
    { key: '/admin/categories', label: '分类管理' },
    { key: '/admin/statistics', label: '平台统计' },
    { key: '/admin/profile', label: '个人资料' },
  ],
};

export default function ConsoleLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [storeApproved, setStoreApproved] = useState(false);

  useEffect(() => {
    if (user?.role !== 'merchant') {
      return;
    }
    let cancelled = false;
    fetchMyStore()
      .then((store) => {
        if (!cancelled) {
          setStoreApproved(store?.status === 'approved');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStoreApproved(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user?.role]);

  if (!user) {
    return null;
  }

  const merchantItems: MenuProps['items'] = storeApproved
    ? [
        { key: '/merchant/store', label: '店铺管理', icon: <ShopOutlined /> },
        { key: '/merchant/products', label: '商品管理', icon: <AppstoreOutlined /> },
        { key: '/merchant/orders', label: '订单处理', icon: <ShoppingCartOutlined /> },
        { key: '/merchant/revenue', label: '今日营收', icon: <DollarOutlined /> },
        { key: '/merchant/profile', label: '个人资料', icon: <IdcardOutlined /> },
      ]
    : [
        { key: '/merchant', label: '工作台', icon: <UserOutlined /> },
        { key: '/merchant/profile', label: '个人资料', icon: <IdcardOutlined /> },
      ];

  const menuItems = user.role === 'merchant' ? merchantItems : workspaceMenus[user.role];

  const pageTitle =
    user.role === 'merchant'
      ? storeApproved
        ? '商家中心'
        : '商家工作台'
      : `${ROLE_LABELS[user.role]}工作台`;

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key.startsWith('/')) {
      navigate(key);
    }
  };

  return (
    <Layout className="console-layout">
      <Sider breakpoint="lg" collapsedWidth="0" className="console-sider">
        <div className="console-brand">Meigo<span className="logo-dot">.</span></div>
        <div className="console-role">
          <Avatar icon={<UserOutlined />} />
          <div>
            <Text strong>{user.nickname}</Text>
            <Tag color="blue">{ROLE_LABELS[user.role]}</Tag>
          </div>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header className="console-header">
          <div className="console-mobile-brand">
            Meigo<span className="logo-dot">.</span>
          </div>
          <Menu
            className="console-mobile-menu"
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
          />
          <Space className="console-actions">
            <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
              返回前台
            </Button>
            <Button
              type="text"
              danger
              icon={<LogoutOutlined />}
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              退出
            </Button>
          </Space>
        </Header>
        <Content className="console-content">
          <Title level={3}>{pageTitle}</Title>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
