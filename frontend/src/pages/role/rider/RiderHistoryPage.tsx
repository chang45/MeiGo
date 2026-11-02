import { useCallback, useEffect, useState } from 'react';
import { Card, Space, Typography, message } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { errorMessage, fetchDeliveryHistory } from '../../../api/rider';
import type { Order } from '../../../types/order';
import RiderOrderList from './RiderOrderList';

const { Paragraph } = Typography;

export default function RiderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await fetchDeliveryHistory());
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <Paragraph type="secondary">已完成的配送记录。</Paragraph>
      <Card title={<Space><CheckCircleOutlined />配送记录</Space>} className="workspace-card">
        <RiderOrderList orders={orders} loading={loading} emptyText="暂无配送记录" />
      </Card>
    </>
  );
}
