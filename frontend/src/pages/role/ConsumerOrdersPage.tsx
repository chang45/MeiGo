import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Card, Empty, List, Popconfirm, Segmented, Space, Spin, Tag, Typography, message } from 'antd';
import { RedoOutlined, ReloadOutlined, ShopOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { errorMessage } from '../../api/http';
import { cancelConsumerOrder, fetchMyOrders } from '../../api/store';
import { useActiveLocation } from '../../store/location';
import { ORDER_STATUS_LABELS, type Order, type OrderStatus } from '../../types/order';
import { reorderOrder } from '../../utils/reorder';
import OrderDistanceSummary from '../../components/OrderDistanceSummary';

const { Text } = Typography;

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'red',
  accepted: 'processing',
  ready: 'cyan',
  delivering: 'gold',
  completed: 'green',
  cancelled: 'default',
};

type OrderFilter = 'all' | 'active' | 'completed' | 'cancelled';

const FILTERS: { label: string; value: OrderFilter }[] = [
  { label: '全部', value: 'all' },
  { label: '进行中', value: 'active' },
  { label: '已送达', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
];

export default function ConsumerOrdersPage() {
  const navigate = useNavigate();
  const { location } = useActiveLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderFilter>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await fetchMyOrders());
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredOrders = useMemo(() => {
    if (filter === 'all') {
      return orders;
    }
    if (filter === 'active') {
      return orders.filter((order) => ['pending', 'accepted', 'ready', 'delivering'].includes(order.status));
    }
    return orders.filter((order) => order.status === filter);
  }, [filter, orders]);

  const cancel = async (id: number) => {
    try {
      await cancelConsumerOrder(id);
      message.success('订单已取消，商品库存已恢复');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  const reorder = async (order: Order) => {
    try {
      await reorderOrder(order, location);
      message.success('已按原订单再次下单，商家正在等待接单');
      navigate('/consumer/orders');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  if (loading) {
    return <Spin style={{ display: 'block', marginTop: 48 }} />;
  }

  return (
    <div className="consumer-orders">
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ReloadOutlined />} onClick={() => void load()}>
          刷新订单
        </Button>
        <Button type="primary" onClick={() => navigate('/')}>
          继续点餐
        </Button>
      </Space>
      <Segmented
        block
        style={{ marginBottom: 16 }}
        options={FILTERS.map((item) => item.label)}
        value={FILTERS.find((item) => item.value === filter)?.label}
        onChange={(label) => {
          const matched = FILTERS.find((item) => item.label === label);
          if (matched) {
            setFilter(matched.value);
          }
        }}
      />
      {orders.length === 0 ? (
        <Card className="workspace-card">
          <Empty description="还没有订单，去附近好店看看吧">
            <Button type="primary" onClick={() => navigate('/')}>
              去点餐
            </Button>
          </Empty>
        </Card>
      ) : (
        <List
          dataSource={filteredOrders}
          locale={{ emptyText: <Empty description="该分类下暂无订单" /> }}
          renderItem={(order) => (
            <Card className="consumer-order-card" variant="borderless">
              <div className="consumer-order-head">
                <Space>
                  <ShopOutlined />
                  <Text strong>{order.merchantName}</Text>
                  <Tag color={STATUS_COLOR[order.status]}>{ORDER_STATUS_LABELS[order.status]}</Tag>
                </Space>
                <Text type="secondary">{new Date(order.createTime).toLocaleString('zh-CN')}</Text>
              </div>
              <div className="consumer-order-items">
                {(order.items ?? []).map((item) => (
                  <div key={item.id}>
                    <span>{item.productName}</span>
                    <span>x{item.quantity}</span>
                    <span>¥{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <OrderDistanceSummary order={order} />
              <div className="consumer-order-foot">
                <Text type="secondary">
                  订单号 {order.orderNo} · 送至 {order.deliveryAddress}
                </Text>
                <Space size={10} align="center">
                  {order.deliveryFee ? (
                    <Text type="secondary">含配送费 ¥{order.deliveryFee.toFixed(2)}</Text>
                  ) : null}
                  <Text strong className="order-amount">
                    ¥{(order.amount ?? 0).toFixed(2)}
                  </Text>
                </Space>
              </div>
              <div className="consumer-order-actions">
                <Button type="link" size="small" onClick={() => navigate(`/consumer/orders/${order.id}`)}>
                  查看详情
                </Button>
                {order.status === 'pending' && (
                  <Popconfirm
                    title="确定取消这笔订单吗？"
                    description="取消后商品库存会恢复"
                    okText="取消订单"
                    cancelText="再想想"
                    onConfirm={() => void cancel(order.id)}
                  >
                    <Button type="link" danger size="small">
                      取消订单
                    </Button>
                  </Popconfirm>
                )}
                <Button
                  type="link"
                  size="small"
                  icon={<RedoOutlined />}
                  onClick={() => void reorder(order)}
                >
                  再来一单
                </Button>
              </div>
            </Card>
          )}
        />
      )}
    </div>
  );
}
