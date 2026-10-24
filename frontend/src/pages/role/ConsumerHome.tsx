import { useEffect, useState } from 'react';
import { Button, Card, Col, Row, Space, Statistic, Tag, Typography, message } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  ShoppingOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { errorMessage } from '../../api/http';
import { fetchMyOrders } from '../../api/store';
import { useAuthStore } from '../../store/auth';
import { useLocationStore } from '../../store/location';
import type { Order } from '../../types/order';

const { Paragraph } = Typography;

export default function ConsumerHome() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const location = useLocationStore((state) => state.location);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetchMyOrders()
      .then(setOrders)
      .catch((error) => message.error(errorMessage(error)));
  }, []);

  const activeOrders = orders.filter((order) =>
    ['pending', 'accepted', 'ready', 'delivering'].includes(order.status),
  ).length;

  return (
    <>
      <Paragraph type="secondary">
        你好，{user?.nickname}。这里可以查看订单和收货地址，也可以回到首页继续点餐。
      </Paragraph>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}><Card><Statistic title="进行中的订单" value={activeOrders} prefix={<ClockCircleOutlined />} /></Card></Col>
        <Col xs={24} sm={8}><Card><Statistic title="累计订单" value={orders.length} prefix={<ShoppingOutlined />} /></Card></Col>
        <Col xs={24} sm={8}><Card><Statistic title="已送达" value={orders.filter((order) => order.status === 'completed').length} prefix={<CheckCircleOutlined />} /></Card></Col>
      </Row>
      <Card title="消费者功能" className="workspace-card">
        <Space direction="vertical" size={14} style={{ width: '100%' }}>
          <Space wrap>
            <Tag color="blue">当前收货位置</Tag>
            <Typography.Text>
              {location ? `${location.city} · ${location.address}` : '尚未设置，点餐前需要先设置位置'}
            </Typography.Text>
          </Space>
          <Space wrap>
            <Button type="primary" onClick={() => navigate('/')}>去点餐</Button>
            <Button icon={<ShoppingOutlined />} onClick={() => navigate('/consumer/orders')}>我的订单</Button>
            <Button icon={<EnvironmentOutlined />} onClick={() => navigate('/consumer/address')}>收货地址</Button>
          </Space>
        </Space>
      </Card>
    </>
  );
}
