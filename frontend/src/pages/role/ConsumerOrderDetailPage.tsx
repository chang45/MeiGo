import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Divider,
  Popconfirm,
  Space,
  Spin,
  Steps,
  Tag,
  Typography,
  message,
} from 'antd';
import { ArrowLeftOutlined, RedoOutlined, ShopOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import OrderDistanceSummary from '../../components/OrderDistanceSummary';
import { errorMessage } from '../../api/http';
import { cancelConsumerOrder, fetchOrderDetail } from '../../api/store';
import { useActiveLocation } from '../../store/location';
import { ORDER_STATUS_LABELS, type Order, type OrderStatus } from '../../types/order';
import { reorderOrder } from '../../utils/reorder';

const { Text, Title } = Typography;

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'red',
  accepted: 'processing',
  ready: 'cyan',
  delivering: 'gold',
  completed: 'green',
  cancelled: 'default',
};

const STEPS = [
  { title: '提交订单' },
  { title: '商家接单' },
  { title: '备餐完成' },
  { title: '骑手配送' },
  { title: '已送达' },
];

function currentStep(status: OrderStatus): number {
  const index = ['pending', 'accepted', 'ready', 'delivering', 'completed'].indexOf(status);
  return index < 0 ? 0 : index;
}

export default function ConsumerOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { location } = useActiveLocation();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setFailed(false);
      setOrder(await fetchOrderDetail(Number(id)));
    } catch (error) {
      setFailed(true);
      message.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const cancel = async () => {
    if (!order) {
      return;
    }
    try {
      await cancelConsumerOrder(order.id);
      message.success('订单已取消，商品库存已恢复');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  const reorder = async () => {
    if (!order) {
      return;
    }
    try {
      await reorderOrder(order, location);
      message.success('已按原订单再次下单');
      navigate('/consumer/orders');
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  if (loading) {
    return <Spin style={{ display: 'block', marginTop: 48 }} />;
  }

  if (failed || !order) {
    return (
      <Card className="workspace-card">
        <Typography.Title level={4}>订单不存在或加载失败</Typography.Title>
        <Space style={{ marginTop: 16 }}>
          <Button onClick={() => void load()}>重新加载</Button>
          <Button type="primary" onClick={() => navigate('/consumer/orders')}>
            返回订单列表
          </Button>
        </Space>
      </Card>
    );
  }

  const eta =
    order.etaMinutes && !['completed', 'cancelled'].includes(order.status)
      ? new Date(new Date(order.createTime).getTime() + order.etaMinutes * 60000)
      : null;

  return (
    <div className="order-detail-page">
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/consumer/orders')} style={{ marginBottom: 16 }}>
        返回订单列表
      </Button>

      <Card className="order-detail-head">
        <Space align="center">
          <ShopOutlined />
          <Title level={4} style={{ margin: 0 }}>{order.merchantName}</Title>
          <Tag color={STATUS_COLOR[order.status]}>{ORDER_STATUS_LABELS[order.status]}</Tag>
        </Space>
        {order.status === 'cancelled' ? (
          <Alert type="warning" showIcon message="订单已取消，如仍需购买可以点击下方「再来一单」" style={{ marginTop: 14 }} />
        ) : (
          <>
            <Steps size="small" current={currentStep(order.status)} items={STEPS} className="order-detail-steps" />
            {eta && (
              <Text type="secondary">
                预计送达：{eta.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}（约 {order.etaMinutes} 分钟）
              </Text>
            )}
          </>
        )}
      </Card>

      <Card title="订单信息" className="order-detail-card">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="订单号">{order.orderNo}</Descriptions.Item>
          <Descriptions.Item label="下单时间">{new Date(order.createTime).toLocaleString('zh-CN')}</Descriptions.Item>
          <Descriptions.Item label="收货地址">{order.deliveryAddress}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{order.customerPhone}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="商品明细" className="order-detail-card">
        {(order.items ?? []).map((item) => (
          <div className="order-detail-item" key={item.id}>
            <span>{item.productName}</span>
            <span>x{item.quantity}</span>
            <strong>¥{(item.price * item.quantity).toFixed(2)}</strong>
          </div>
        ))}
        <Divider style={{ margin: '12px 0' }} />
        <div className="order-detail-item">
          <span>商品小计</span>
          <span />
          <strong>¥{(order.subtotal ?? 0).toFixed(2)}</strong>
        </div>
        <div className="order-detail-item">
          <span>配送费</span>
          <span />
          <strong>¥{(order.deliveryFee ?? 0).toFixed(2)}</strong>
        </div>
        <div className="order-detail-item order-detail-total">
          <span>实付</span>
          <span />
          <strong>¥{(order.amount ?? 0).toFixed(2)}</strong>
        </div>
      </Card>

      <OrderDistanceSummary order={order} />

      <Space style={{ marginTop: 20 }}>
        {order.status === 'pending' && (
          <Popconfirm
            title="确定取消这笔订单吗？"
            description="取消后商品库存会恢复"
            okText="取消订单"
            cancelText="再想想"
            onConfirm={() => void cancel()}
          >
            <Button danger>取消订单</Button>
          </Popconfirm>
        )}
        <Button type="primary" icon={<RedoOutlined />} onClick={() => void reorder()}>
          再来一单
        </Button>
      </Space>
    </div>
  );
}
