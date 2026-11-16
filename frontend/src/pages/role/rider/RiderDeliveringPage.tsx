import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Space, Typography, message } from 'antd';
import { CarOutlined, ReloadOutlined } from '@ant-design/icons';
import { deliverOrder, errorMessage, fetchMyDeliveries } from '../../../api/rider';
import type { Order } from '../../../types/order';
import RiderOrderList from './RiderOrderList';

const { Paragraph } = Typography;

export default function RiderDeliveringPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    try {
      setOrders(await fetchMyDeliveries());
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
    const timer = window.setInterval(() => void load(true), 10000);
    return () => window.clearInterval(timer);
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
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ReloadOutlined />} onClick={() => void load()}>
          刷新
        </Button>
        <Paragraph type="secondary" style={{ margin: 0 }}>
          你已抢到的订单，送达后点击确认完成；列表每 10 秒自动刷新。
        </Paragraph>
      </Space>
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
