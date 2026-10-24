import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Empty, List, Space, Spin, Tag, Typography, message } from 'antd';
import { ReloadOutlined, ShopOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { errorMessage } from '../../api/http';
import { fetchMyOrders } from '../../api/store';
import { ORDER_STATUS_LABELS, type Order, type OrderStatus } from '../../types/order';
import OrderDistanceSummary from '../../components/OrderDistanceSummary';

const { Text } = Typography;

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'red',
  accepted: 'processing',
  ready: 'cyan',
  delivering: 'gold',
  completed: 'green',
};

export default function ConsumerOrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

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
          dataSource={orders}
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
                <Text strong className="order-amount">
                  ¥{(order.amount ?? 0).toFixed(2)}
                </Text>
              </div>
            </Card>
          )}
        />
      )}
    </div>
  );
}
