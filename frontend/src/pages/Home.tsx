import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Col,
  Empty,
  Rate,
  Row,
  Skeleton,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  AimOutlined,
  AppleOutlined,
  CoffeeOutlined,
  EnvironmentOutlined,
  FireOutlined,
  MedicineBoxOutlined,
  ShopOutlined,
  ShoppingOutlined,
} from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import LocationModal from '../components/LocationModal';
import UnifiedCard from '../components/UnifiedCard';
import { errorMessage } from '../api/http';
import { fetchStoreCategories, type StoreCategory } from '../api/category';
import { fetchNearbyStores } from '../api/store';
import { useActiveLocation } from '../store/location';
import type { NearbyStores, StoreSummary } from '../types/store';
import { formatDistanceKm } from '../utils/distance';

const { Title, Text } = Typography;

const DEFAULT_CATEGORIES = [
  { id: '全部', icon: <FireOutlined />, label: '全部' },
  { id: '外卖', icon: <ShopOutlined />, label: '外卖' },
  { id: '到店美食', icon: <CoffeeOutlined />, label: '到店美食' },
  { id: '超市便利', icon: <ShoppingOutlined />, label: '超市便利' },
  { id: '果蔬生鲜', icon: <AppleOutlined />, label: '果蔬生鲜' },
  { id: '买药', icon: <MedicineBoxOutlined />, label: '买药' },
];

export default function Home() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { location } = useActiveLocation();
  const [data, setData] = useState<NearbyStores | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationOpen, setLocationOpen] = useState(false);
  const [remoteCategories, setRemoteCategories] = useState<StoreCategory[] | null>(null);
  const recommendRef = useRef<HTMLElement>(null);

  const categories = remoteCategories
    ? [
        { id: '全部', icon: <FireOutlined />, label: '全部' },
        ...remoteCategories.map((item) => ({
          id: item.name,
          icon: <span>{item.icon ?? '🏷️'}</span>,
          label: item.name,
        })),
      ]
    : DEFAULT_CATEGORIES;

  useEffect(() => {
    let cancelled = false;
    fetchStoreCategories()
      .then((items) => {
        if (!cancelled) {
          setRemoteCategories(items);
        }
      })
      .catch(() => {
        // 分类接口不可用时保留内置分类，页面仍可浏览门店。
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const category = searchParams.get('category') ?? '全部';
  const keyword = searchParams.get('keyword') ?? '';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchNearbyStores({
      latitude: location?.latitude,
      longitude: location?.longitude,
      category: category === '全部' ? undefined : category,
      keyword: keyword || undefined,
    })
      .then((result) => {
        if (!cancelled) {
          setData(result);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          message.error(errorMessage(error));
          setData({ items: [], radiusKm: 3 });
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
  }, [location?.latitude, location?.longitude, category, keyword]);

  const setCategory = (id: string) => {
    const next = new URLSearchParams(searchParams);
    if (id === '全部') {
      next.delete('category');
    } else {
      next.set('category', id);
    }
    setSearchParams(next);
  };

  const clearKeyword = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('keyword');
    setSearchParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('keyword');
    next.delete('category');
    setSearchParams(next);
  };

  const filtersActive = keyword !== '' || category !== '全部';

  const openStore = (store: StoreSummary) => {
    navigate(`/store/${store.id}`);
  };

  return (
    <div className="home">
      <div className="home-inner">
        <section className="hero-section">
          <div className="hero hero-redesigned">
            <div className="hero-copy">
              <Text className="hero-kicker">MEIGO LOCAL</Text>
              <Title level={2}>今天想吃什么？</Title>
              <Text className="hero-sub">
                {location ? (
                  <>
                    <EnvironmentOutlined /> 送至 {location.spot}
                  </>
                ) : (
                  '先选择校内送达地点，为你推荐可以配送的商家'
                )}
              </Text>
              <Space wrap>
                <Button
                  type="primary"
                  size="large"
                  className="hero-btn"
                  onClick={() => recommendRef.current?.scrollIntoView({ behavior: 'smooth' })}
                >
                  开始点餐
                </Button>
                <Button
                  size="large"
                  className="hero-btn ghost"
                  icon={<AimOutlined />}
                  onClick={() => setLocationOpen(true)}
                >
                  {location ? '修改收货位置' : '定位当前位置'}
                </Button>
              </Space>
            </div>
            <div className="hero-note">
              <span className="hero-note-emoji">📍</span>
              <div>
                <Text strong>{location ? `${location.campus} · ${location.spot}` : '位置未设置'}</Text>
                <Text type="secondary">
                  {location ? '按直线距离推荐，下单前可补充楼栋门牌' : '设置位置后即可查看校内商家并下单'}
                </Text>
              </div>
            </div>
          </div>
        </section>

        <section className="category-section">
          <UnifiedCard hoverable={false} className="category-card">
            <div className="category-grid">
              {categories.map((item) => (
                <button
                  type="button"
                  className={`category-item${category === item.id ? ' active' : ''}`}
                  key={item.id}
                  onClick={() => setCategory(item.id)}
                >
                  <span className="category-icon">{item.icon}</span>
                  <span className="category-label">{item.label}</span>
                </button>
              ))}
            </div>
          </UnifiedCard>
        </section>

        <section className="recommend-section" ref={recommendRef}>
          <div className="section-head">
            <div>
              <Title level={4}>{location ? '附近好店' : '校内好店'}</Title>
              <Text type="secondary">
                {keyword
                  ? `“${keyword}”的搜索结果`
                  : location
                    ? `${location.campus} · ${location.spot} 附近可配送的商家`
                    : '设置位置后，距离和配送范围会更准确'}
              </Text>
            </div>
            {!location && (
              <Button type="primary" ghost icon={<AimOutlined />} onClick={() => setLocationOpen(true)}>
                设置位置
              </Button>
            )}
          </div>

          {filtersActive && (
            <Space wrap size={8} style={{ marginBottom: 16 }}>
              <Text type="secondary">当前筛选</Text>
              {keyword && (
                <Tag closable color="blue" onClose={clearKeyword}>
                  关键词：{keyword}
                </Tag>
              )}
              {category !== '全部' && (
                <Tag closable color="blue" onClose={() => setCategory('全部')}>
                  分类：{category}
                </Tag>
              )}
              <Button type="link" size="small" style={{ padding: 0 }} onClick={clearFilters}>
                清除全部
              </Button>
            </Space>
          )}

          {loading ? (
            <Row gutter={[20, 20]}>
              {[1, 2, 3, 4, 5, 6].map((key) => (
                <Col xs={24} sm={12} md={8} key={key}>
                  <UnifiedCard hoverable={false}>
                    <Skeleton active paragraph={{ rows: 3 }} />
                  </UnifiedCard>
                </Col>
              ))}
            </Row>
          ) : data && data.items.length > 0 ? (
            <Row gutter={[20, 20]}>
              {data.items.map((store) => (
                <Col xs={24} sm={12} md={8} key={store.id}>
                  <UnifiedCard
                    className="shop-card"
                    onClick={() => openStore(store)}
                    cover={
                      <div className="shop-cover shop-cover-emoji">
                        <span className="shop-emoji">{store.emoji ?? '🏬'}</span>
                        <Tag className="shop-category-tag" bordered={false}>
                          {store.category ?? '门店'}
                        </Tag>
                      </div>
                    }
                  >
                    <div className="shop-title-row">
                      <div className="shop-title">{store.name}</div>
                      {store.distanceKm != null && (
                        <span className="shop-distance distance-strong">
                          {formatDistanceKm(store.routeDistanceKm ?? store.distanceKm)}
                        </span>
                      )}
                    </div>
                    <div className="shop-meta">
                      <Rate disabled allowHalf value={store.score} className="shop-rate" />
                      <span className="shop-score">{store.score.toFixed(1)}</span>
                      <span className="shop-distance">· {store.deliveryMinutes} 分钟送达</span>
                    </div>
                    <div className="shop-tags">
                      {store.tags.map((tag) => (
                        <Tag key={tag} bordered={false}>
                          {tag}
                        </Tag>
                      ))}
                    </div>
                    {store.recommendedItems.length > 0 && (
                      <div className="shop-recommendations" aria-label="推荐商品">
                        {store.recommendedItems.slice(0, 3).map((item) => (
                          <span className="shop-recommendation" key={item.id}>
                            <span>{item.name}</span>
                            <strong>¥{item.price.toFixed(2)}</strong>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="shop-bottom">
                      <span className="shop-price">
                        <span className="price-symbol">¥</span>
                        {store.minPrice ?? '--'}
                        <span className="price-unit">起</span>
                      </span>
                      <span className="shop-fee">
                        起送 ¥{store.minOrderAmount} · 配送 ¥{store.deliveryFee}
                      </span>
                    </div>
                    <div className="shop-time">{store.productCount} 件商品</div>
                    <Text className="shop-address" type="secondary" ellipsis>
                      <EnvironmentOutlined /> {store.address}
                    </Text>
                  </UnifiedCard>
                </Col>
              ))}
            </Row>
          ) : (
            <Empty description="没有找到匹配的商家，换个分类或关键词试试">
              {filtersActive && <Button onClick={clearFilters}>清除筛选条件</Button>}
            </Empty>
          )}
        </section>
      </div>
      <LocationModal open={locationOpen} onClose={() => setLocationOpen(false)} />
    </div>
  );
}
