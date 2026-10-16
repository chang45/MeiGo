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

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await fetchAvailableOrders());
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const accept = async (id: number) => {
    try {
      await acceptOrder(id);
      message.success('取货成功，开始配送');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  return (
    <>
      <Paragraph type="secondary">商家已出餐的订单会出现在这里，取货后开始配送。</Paragraph>
      <Card title={<Space><InboxOutlined />待接订单</Space>} className="workspace-card">
        <RiderOrderList
          orders={orders}
          loading={loading}
          emptyText="暂无可接订单"
          renderActions={(order) => [
            <Button key="accept" type="primary" size="small" onClick={() => void accept(order.id)}>
              取货配送
            </Button>,
          ]}
        />
      </Card>
    </>
  );
}
