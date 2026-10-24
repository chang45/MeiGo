import { CarOutlined, EnvironmentOutlined, ShopOutlined } from '@ant-design/icons';
import { Typography } from 'antd';
import type { Order } from '../types/order';
import { formatDistanceKm } from '../utils/distance';

const { Text } = Typography;

interface OrderDistanceSummaryProps {
  order: Order;
}

/** 订单中三个参与方之间的距离摘要，统一使用直线距离口径。 */
export default function OrderDistanceSummary({ order }: OrderDistanceSummaryProps) {
  const metrics = [
    {
      label: '商家 → 顾客',
      value: formatDistanceKm(order.merchantToCustomerDistanceKm),
      icon: <ShopOutlined />,
    },
    {
      label: '骑手 → 顾客',
      value:
        order.riderToCustomerDistanceKm == null
          ? '骑手接单后显示'
          : formatDistanceKm(order.riderToCustomerDistanceKm),
      icon: <EnvironmentOutlined />,
    },
    {
      label: '骑手 → 商家',
      value:
        order.riderToMerchantDistanceKm == null
          ? '骑手接单后显示'
          : formatDistanceKm(order.riderToMerchantDistanceKm),
      icon: <CarOutlined />,
    },
  ];

  return (
    <div className="order-distance-summary" aria-label="订单距离">
      {metrics.map((metric) => (
        <div className="order-distance-item" key={metric.label}>
          <span className="order-distance-icon">{metric.icon}</span>
          <div>
            <Text type="secondary">{metric.label}</Text>
            <strong>{metric.value}</strong>
          </div>
        </div>
      ))}
      <Text className="order-distance-note" type="secondary">
        距离按地图直线估算，实际配送以骑手路线为准
      </Text>
    </div>
  );
}
