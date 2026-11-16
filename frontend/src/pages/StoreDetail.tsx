import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Divider,
  Empty,
  Form,
  Input,
  Modal,
  Result,
  Skeleton,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  ArrowLeftOutlined,
  EnvironmentOutlined,
  MinusOutlined,
  PlusOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import LocationModal from '../components/LocationModal';
import { errorMessage } from '../api/http';
import { createConsumerOrder, fetchStoreDetail } from '../api/store';
import { useAuthStore } from '../store/auth';
import { fullAddress, useActiveLocation } from '../store/location';
import type { StoreDetail, StoreProduct } from '../types/store';
import { formatDistanceKm } from '../utils/distance';

const { Title, Text } = Typography;

export default function StoreDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { location } = useActiveLocation();
  const user = useAuthStore((state) => state.user);
  const [detail, setDetail] = useState<StoreDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [locationOpen, setLocationOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm<{ phone: string }>();

  useEffect(() => {
    if (checkoutOpen) {
      form.setFieldsValue({ phone: user?.phone ?? '' });
    }
  }, [checkoutOpen, form, user?.phone]);

  const storeId = Number(id);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    fetchStoreDetail(storeId, {
      latitude: location?.latitude,
      longitude: location?.longitude,
    })
      .then((result) => {
        if (!cancelled) {
          setDetail(result);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setFailed(true);
          message.error(errorMessage(error));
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
  }, [storeId, location?.latitude, location?.longitude]);

  useEffect(() => {
    setCart({});
  }, [storeId]);

  const products = detail?.products ?? [];
  const grouped = useMemo(() => {
    const groups = new Map<string, StoreProduct[]>();
    for (const product of products) {
      const key = product.category ?? '其他';
      groups.set(key, [...(groups.get(key) ?? []), product]);
    }
    return [...groups.entries()];
  }, [products]);

  const cartLines = products
    .filter((product) => (cart[product.id] ?? 0) > 0)
    .map((product) => ({ product, quantity: cart[product.id] }));
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  const changeQuantity = (product: StoreProduct, delta: number) => {
    setCart((previous) => {
      const current = previous[product.id] ?? 0;
      const next = Math.min(product.stock, Math.max(0, current + delta));
      const copy = { ...previous };
      if (next === 0) {
        delete copy[product.id];
      } else {
        copy[product.id] = next;
      }
      return copy;
    });
  };

  const openCheckout = () => {
    if (cartCount === 0) {
      message.warning('请先选择商品');
      return;
    }
    if (!detail?.store.isOpen) {
      message.warning('门店休息中，暂不接单');
      return;
    }
    if (!location) {
      message.warning('请先设置收货位置，再提交订单');
      setLocationOpen(true);
      return;
    }
    setCheckoutOpen(true);
  };

  const submitOrder = async ({ phone }: { phone: string }) => {
    if (!detail || !location) {
      return;
    }
    if (!detail.store.isOpen) {
      message.warning('门店休息中，暂不接单');
      return;
    }
    if (!user) {
      navigate(`/login?redirect=/store/${detail.store.id}`);
      return;
    }
    if (user.role !== 'consumer') {
      message.warning('请使用消费者账号下单');
      return;
    }
    setSubmitting(true);
    try {
      await createConsumerOrder({
        merchantId: detail.store.id,
        address: fullAddress(location),
        latitude: location.latitude,
        longitude: location.longitude,
        phone,
        items: cartLines.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
        })),
      });
      setCheckoutOpen(false);
      setCart({});
      message.success('下单成功，商家正在等待接单');
      navigate('/consumer/orders');
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (failed) {
    return (
      <div className="store-page">
        <Result
          status="404"
          title="门店不存在"
          extra={<Button onClick={() => navigate('/')}>返回首页</Button>}
        />
      </div>
    );
  }

  if (loading || !detail) {
    return (
      <div className="store-page">
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  const { store } = detail;
  const deliveryFee = store.deliveryFee ?? 0;
  const checkoutTotal = cartTotal + deliveryFee;
  const shortfall = Math.max(0, (store.minOrderAmount ?? 0) - cartTotal);

  return (
    <div className="store-page">
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
        返回
      </Button>

      <div className="store-hero">
        <div className="store-hero-emoji">{store.emoji ?? '🏬'}</div>
        <div className="store-hero-info">
          <Space wrap align="center">
            <Title level={2}>{store.name}</Title>
            <Tag color="blue">{store.category ?? '门店'}</Tag>
            <Tag color={store.isOpen ? 'green' : 'default'}>{store.isOpen ? '营业中' : '休息中'}</Tag>
          </Space>
          <Text type="secondary">{store.description}</Text>
          <div className="store-hero-meta">
            <span className="score-badge">{store.score.toFixed(1)} 分</span>
            <span>{store.deliveryMinutes} 分钟送达</span>
            {store.distanceKm != null && (
              <span>
                <EnvironmentOutlined /> 距你 {formatDistanceKm(store.routeDistanceKm ?? store.distanceKm)}
              </span>
            )}
            <span>起送 ¥{store.minOrderAmount}</span>
            <span>配送费 ¥{store.deliveryFee}</span>
            <span>{store.productCount} 件在售</span>
          </div>
          <Text type="secondary">{store.address}</Text>
        </div>
      </div>

      {!location && (
        <Alert
          className="store-location-alert"
          type="warning"
          showIcon
          message="还没有设置收货位置"
          description="设置位置后才能估算配送距离并提交订单。"
          action={<Button onClick={() => setLocationOpen(true)}>去设置</Button>}
        />
      )}

      <div className="store-menu-head">
        <Title level={4}>在售商品</Title>
        <Text type="secondary">商品价格以结算页为准</Text>
      </div>

      {grouped.length > 0 ? (
        grouped.map(([category, list]) => (
          <section className="product-group" key={category}>
            <Title level={5}>{category}</Title>
            {list.map((product) => {
              const quantity = cart[product.id] ?? 0;
              return (
                <div className="product-row" key={product.id}>
                  <div className="product-avatar">{product.name.slice(0, 1)}</div>
                  <div className="product-copy">
                    <Text strong>{product.name}</Text>
                    <Text type="secondary">{product.description}</Text>
                    <Space>
                      <span className="product-price">¥{product.price.toFixed(2)}</span>
                      <Text type="secondary">库存 {product.stock}</Text>
                    </Space>
                  </div>
                  <div className="quantity-control">
                    {quantity > 0 && (
                      <>
                        <Button
                          shape="circle"
                          size="small"
                          icon={<MinusOutlined />}
                          onClick={() => changeQuantity(product, -1)}
                        />
                        <span>{quantity}</span>
                      </>
                    )}
                    <Button
                      type={quantity > 0 ? 'default' : 'primary'}
                      shape="circle"
                      size="small"
                      icon={<PlusOutlined />}
                      disabled={product.stock <= quantity}
                      onClick={() => changeQuantity(product, 1)}
                    />
                  </div>
                </div>
              );
            })}
          </section>
        ))
      ) : (
        <Empty description="门店暂时没有在售商品" />
      )}

      {cartCount > 0 && (
        <div className="cart-bar">
          <div className="cart-summary">
            <ShoppingCartOutlined />
            <span>{cartCount} 件商品</span>
            <strong>¥{cartTotal.toFixed(2)}</strong>
          </div>
          <Button type="primary" size="large" onClick={openCheckout}>
            去结算
          </Button>
        </div>
      )}

      <Modal
        open={checkoutOpen}
        title="确认订单"
        footer={null}
        onCancel={() => setCheckoutOpen(false)}
        forceRender
      >
        <div className="checkout-address">
          <EnvironmentOutlined />
          <div>
            <Text strong>{location ? fullAddress(location) : '未设置位置'}</Text>
            <Text type="secondary">校内配送 · 收货位置</Text>
          </div>
          <Button size="small" onClick={() => setLocationOpen(true)}>
            修改
          </Button>
        </div>
        <Divider />
        {cartLines.map((line) => (
          <div className="checkout-line" key={line.product.id}>
            <span>{line.product.name}</span>
            <span>x{line.quantity}</span>
            <strong>¥{(line.product.price * line.quantity).toFixed(2)}</strong>
          </div>
        ))}
        <div className="checkout-fee">
          <div>
            <span>商品小计</span>
            <strong>¥{cartTotal.toFixed(2)}</strong>
          </div>
          <div>
            <span>配送费</span>
            <strong>¥{deliveryFee.toFixed(2)}</strong>
          </div>
        </div>
        {shortfall > 0 ? (
          <Alert
            type="warning"
            showIcon
            message={`还差 ¥${shortfall.toFixed(2)} 达到起送价 ¥${store.minOrderAmount.toFixed(2)}`}
            style={{ marginBottom: 14 }}
          />
        ) : (
          <div className="checkout-total">
            <span>合计</span>
            <strong>¥{checkoutTotal.toFixed(2)}</strong>
          </div>
        )}
        {!user ? (
          <Alert
            type="info"
            showIcon
            message="下单前需要先登录消费者账号"
            action={
              <Button type="primary" size="small" onClick={() => navigate(`/login?redirect=/store/${store.id}`)}>
                去登录
              </Button>
            }
          />
        ) : user.role !== 'consumer' ? (
          <Alert type="warning" showIcon message="当前账号不是消费者账号，无法下单" />
        ) : (
          <Form form={form} layout="vertical" onFinish={submitOrder}>
            <Form.Item
              label="联系电话"
              name="phone"
              rules={[
                { required: true, message: '请填写联系电话' },
                { pattern: /^1\d{10}$/, message: '请输入正确的手机号' },
              ]}
            >
              <Input placeholder="用于骑手联系你" maxLength={11} />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              loading={submitting}
              disabled={shortfall > 0}
            >
              提交订单 · ¥{checkoutTotal.toFixed(2)}
            </Button>
          </Form>
        )}
      </Modal>

      <LocationModal open={locationOpen} onClose={() => setLocationOpen(false)} />
    </div>
  );
}
