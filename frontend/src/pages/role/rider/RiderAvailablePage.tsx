import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Space, Typography, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { acceptOrder, errorMessage, fetchAvailableOrders } from '../../../api/rider';
import type { Order } from '../../../types/order';
import RiderOrderList from './RiderOrderList';

const { Paragraph } = Typography;

export default function RiderAvailablePage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    try {
      setOrders(await fetchAvailableOrders());
    } catch (error) {
      if (!silent) {
        message.error(errorMessage(error));
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(true), 5000);
    return () => window.clearInterval(timer);
  }, [load]);

  const accept = async (id: number) => {
    try {
      await acceptOrder(id);
      message.success('抢单成功，已进入我的配送');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  return (
    <>
      <Paragraph type="secondary">商家已出餐的订单会出现在这里，先抢先得；抢单成功后进入“我的配送”。</Paragraph>
      <Card title={<Space><InboxOutlined />抢单大厅</Space>} className="workspace-card">
        <RiderOrderList
          orders={orders}
          loading={loading}
          emptyText="暂无可抢订单"
          renderActions={(order) => [
            <Button key="accept" type="primary" size="small" onClick={() => void accept(order.id)}>
              抢单
            </Button>,
          ]}
        />
      </Card>
    </>
  );
}
