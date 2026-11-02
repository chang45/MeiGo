import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Space, Typography, message } from 'antd';
import { CarOutlined } from '@ant-design/icons';
import { deliverOrder, errorMessage, fetchMyDeliveries } from '../../../api/rider';
import type { Order } from '../../../types/order';
import RiderOrderList from './RiderOrderList';

const { Paragraph } = Typography;

export default function RiderDeliveringPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await fetchMyDeliveries());
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const deliver = async (id: number) => {
    try {
      await deliverOrder(id);
      message.success('订单已送达');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  return (
    <>
      <Paragraph type="secondary">你已抢到的订单，送达后点击确认完成。</Paragraph>
      <Card title={<Space><CarOutlined />我的配送</Space>} className="workspace-card">
        <RiderOrderList
          orders={orders}
          loading={loading}
          emptyText="暂无进行中的配送"
          renderActions={(order) => [
            <Button key="deliver" type="primary" size="small" onClick={() => void deliver(order.id)}>
              确认送达
            </Button>,
          ]}
        />
      </Card>
    </>
  );
}
