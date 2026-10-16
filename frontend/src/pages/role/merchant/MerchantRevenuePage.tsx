import { useEffect, useState } from 'react';
import { Card, Col, Row, Spin, Statistic, Typography, message } from 'antd';
import { CheckCircleOutlined, DollarOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Navigate } from 'react-router-dom';
import { errorMessage, fetchRevenueOverview } from '../../../api/merchant';
import type { RevenueOverview } from '../../../types/admin';
import { useMerchantStore } from './useMerchantStore';

const { Paragraph } = Typography;

export default function MerchantRevenuePage() {
  const { store, loading: storeLoading } = useMerchantStore();
  const [data, setData] = useState<RevenueOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!store || store.status !== 'approved') {
      return;
    }
    fetchRevenueOverview()
      .then(setData)
      .catch((error) => message.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, [store]);

  if (storeLoading) {
    return <Spin style={{ display: 'block', marginTop: 48 }} />;
  }
  if (!store || store.status !== 'approved') {
    return <Navigate to="/merchant" replace />;
  }

  return (
    <>
      <Paragraph type="secondary">统计今日已送达订单的营收情况。</Paragraph>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="今日营收"
              value={data?.todayRevenue ?? 0}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="今日订单"
              value={data?.todayOrders ?? 0}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="今日已完成"
              value={data?.todayCompleted ?? 0}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
}
