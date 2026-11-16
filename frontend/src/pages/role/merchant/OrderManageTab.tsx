import { useCallback, useEffect, useState } from 'react';
import { Button, Empty, List, Segmented, Space, Tag, Typography, message } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { confirmMerchantOrder, errorMessage, fetchStoreOrders, markOrderReady } from '../../../api/merchant';
import { ORDER_STATUS_LABELS, type Order, type OrderStatus } from '../../../types/order';
import { formatDistanceKm } from '../../../utils/distance';

const { Paragraph } = Typography;

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'red',
  accepted: 'processing',
  ready: 'cyan',
  delivering: 'gold',
  completed: 'green',
  cancelled: 'default',
};

const FILTERS: { label: string; value: OrderStatus | 'all' }[] = [
  { label: '全部', value: 'all' },
  { label: '待接单', value: 'pending' },
  { label: '备餐中', value: 'accepted' },
  { label: '待取货', value: 'ready' },
  { label: '配送中', value: 'delivering' },
  { label: '已送达', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
];

export default function OrderManageTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    try {
      setOrders(await fetchStoreOrders(filter === 'all' ? undefined : filter));
    } catch (error) {
      if (!silent) {
        message.error(errorMessage(error));
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [filter]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(true), 10000);
    return () => window.clearInterval(timer);
  }, [load]);

  const confirm = async (id: number) => {
    try {
      await confirmMerchantOrder(id);
      message.success('已接单，开始备餐');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  const ready = async (id: number) => {
    try {
      await markOrderReady(id);
      message.success('已出餐，等待骑手取货');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  return (
    <>
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ReloadOutlined />} onClick={() => void load()}>
          刷新
        </Button>
        <Typography.Text type="secondary">每 10 秒自动刷新</Typography.Text>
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
      {orders.length === 0 && !loading ? (
        <Empty description="暂无订单" />
      ) : (
        <List
          loading={loading}
          dataSource={orders}
          renderItem={(order) => {
            const actions = [];
            if (order.status === 'pending') {
              actions.push(
                <Button key="accept" type="primary" size="small" onClick={() => void confirm(order.id)}>
                  接单
                </Button>,
              );
            }
            if (order.status === 'accepted') {
              actions.push(
                <Button key="ready" type="primary" size="small" onClick={() => void ready(order.id)}>
                  出餐
                </Button>,
              );
            }
            return (
              <List.Item actions={actions}>
                <List.Item.Meta
                  title={
                    <Space>
                      <span>订单 {order.orderNo}</span>
                      <Tag color="geekblue">{order.campus ?? '未知'}</Tag>
                      <Tag color={STATUS_COLOR[order.status]}>{ORDER_STATUS_LABELS[order.status]}</Tag>
                    </Space>
                  }
                  description={
                    <>
                      <div>顾客：{order.customerName}（{order.customerPhone}）</div>
                      <div>配送地址：{order.deliveryAddress}</div>
                      <div>
                        商家距顾客：{formatDistanceKm(order.merchantToCustomerDistanceKm)}
                        {order.riderToCustomerDistanceKm != null && (
                          <span>　骑手距顾客：{formatDistanceKm(order.riderToCustomerDistanceKm)}</span>
                        )}
                      </div>
                    </>
                  }
                />
              </List.Item>
            );
          }}
        />
      )}
      <Paragraph type="secondary" style={{ marginTop: 12 }}>
        新订单请先接单，备餐完成后点击出餐，订单会进入骑手可接单列表。
      </Paragraph>
    </>
  );
}
