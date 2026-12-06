import { useEffect, useMemo, useState } from 'react';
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
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import LocationModal from './LocationModal';
import { ROLE_HOME, ROLE_LABELS } from '../types/auth';
import { useAuthStore } from '../store/auth';
import { useActiveLocation } from '../store/location';

const searchOptions = ['全部', '外卖', '到店美食', '超市便利', '果蔬生鲜', '买药'].map((value) => ({
  value,
  label: value,
}));

export default function Header() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { location } = useActiveLocation();
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('全部');
  const [locationOpen, setLocationOpen] = useState(false);
  const routerLocation = useLocation();
  const [searchParams] = useSearchParams();
  const isHome = routerLocation.pathname === '/';

  // 首页的筛选条件以 URL 为准：地址栏变化（搜索、点击分类、浏览器前进后退）时同步顶栏，避免显示与实际结果不一致。
  useEffect(() => {
    if (!isHome) {
      return;
    }
    setKeyword(searchParams.get('keyword') ?? '');
    setCategory(searchParams.get('category') ?? '全部');
  }, [isHome, searchParams]);

  // 分类来自远程配置时可能不在内置选项里，这里兜底显示当前名称，避免下拉框显示成空值。
  const selectOptions = useMemo(() => {
    if (searchOptions.some((option) => option.value === category)) {
      return searchOptions;
    }
    return [...searchOptions, { value: category, label: category }];
  }, [category]);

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
              {location?.spot ?? '设置收货位置'}
              <DownOutlined className="city-arrow" />
            </span>
            {location && <span className="location-address">{location.campus}</span>}
          </span>
        </button>

        <Space.Compact block className="header-search">
          <Select
            className="search-select"
            value={category}
            options={selectOptions}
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
