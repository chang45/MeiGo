import { useState } from 'react';
import { Badge, Button, Dropdown, Input, Select, Space, Tag } from 'antd';
import type { MenuProps } from 'antd';
import {
  DownOutlined,
  EnvironmentOutlined,
  LogoutOutlined,
  SearchOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import LocationModal from './LocationModal';
import { ROLE_HOME, ROLE_LABELS } from '../types/auth';
import { useAuthStore } from '../store/auth';
import { useLocationStore } from '../store/location';

const searchOptions = ['全部', '外卖', '到店美食', '超市便利', '果蔬生鲜', '买药'].map((value) => ({
  value,
  label: value,
}));

export default function Header() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const location = useLocationStore((state) => state.location);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('全部');
  const [locationOpen, setLocationOpen] = useState(false);

  const userMenuItems: MenuProps['items'] = user
    ? [
        {
          key: 'workspace',
          icon: <SettingOutlined />,
          label: `进入${ROLE_LABELS[user.role]}工作台`,
        },
        { type: 'divider' },
        { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
      ]
    : [];

  const handleUserMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'workspace' && user) {
      navigate(user.role === 'consumer' ? '/consumer' : ROLE_HOME[user.role]);
    }
    if (key === 'logout') {
      logout();
      navigate('/');
    }
  };

  const search = () => {
    const params = new URLSearchParams();
    if (keyword.trim()) {
      params.set('keyword', keyword.trim());
    }
    if (category !== '全部') {
      params.set('category', category);
    }
    navigate({ pathname: '/', search: params.toString() });
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="logo" role="button" tabIndex={0} onClick={() => navigate('/')}>
          Meigo<span className="logo-dot">.</span>
        </div>

        <button type="button" className="location-button" onClick={() => setLocationOpen(true)}>
          <EnvironmentOutlined />
          <span className="location-copy">
            <span className="location-city">
              {location?.city ?? '设置收货位置'}
              <DownOutlined className="city-arrow" />
            </span>
            {location && <span className="location-address">{location.address}</span>}
          </span>
        </button>

        <Space.Compact block className="header-search">
          <Select
            className="search-select"
            value={category}
            options={searchOptions}
            size="large"
            onChange={setCategory}
          />
          <Input
            className="search-input"
            placeholder="搜索商家、商品"
            size="large"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onPressEnter={search}
          />
          <Button
            className="search-button"
            size="large"
            icon={<SearchOutlined />}
            aria-label="搜索"
            onClick={search}
          />
        </Space.Compact>

        <div className="header-actions">
          {user ? (
            <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenuClick }} trigger={['click']}>
              <Button type="text" className="user-menu-button">
                <Space size={6}>
                  <UserOutlined />
                  <span>{user.nickname}</span>
                  <Tag color="blue">{ROLE_LABELS[user.role]}</Tag>
                  <DownOutlined />
                </Space>
              </Button>
            </Dropdown>
          ) : (
            <>
              <Button type="text" size="large" onClick={() => navigate('/login')}>
                登录
              </Button>
              <Button type="primary" size="large" className="signup-btn" onClick={() => navigate('/register')}>
                注册
              </Button>
            </>
          )}
          <Badge count={0} size="small" offset={[2, -2]}>
            <Button
              type="text"
              icon={<ShoppingCartOutlined />}
              aria-label="我的订单"
              onClick={() => navigate('/consumer/orders')}
            />
          </Badge>
        </div>
      </div>
      <LocationModal open={locationOpen} onClose={() => setLocationOpen(false)} />
    </header>
  );
}
