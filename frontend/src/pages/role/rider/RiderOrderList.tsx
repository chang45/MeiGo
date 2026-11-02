import { Empty, List, Space, Tag } from 'antd';
import type { ReactNode } from 'react';
import { ORDER_STATUS_LABELS, type Order, type OrderStatus } from '../../../types/order';
import { formatDistanceKm } from '../../../utils/distance';

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'default',
  accepted: 'processing',
  ready: 'cyan',
  delivering: 'gold',
  completed: 'green',
  cancelled: 'default',
};

interface RiderOrderListProps {
  orders: Order[];
  loading: boolean;
  emptyText: string;
  renderActions?: (order: Order) => ReactNode[];
}

export default function RiderOrderList({ orders, loading, emptyText, renderActions }: RiderOrderListProps) {
  return (
    <List
      loading={loading}
      dataSource={orders}
      locale={{ emptyText: <Empty description={emptyText} /> }}
      renderItem={(order) => (
        <List.Item actions={renderActions ? renderActions(order) : undefined}>
          <List.Item.Meta
            title={
              <Space>
                <span>{order.merchantName}</span>
                <Tag color="geekblue">{order.campus ?? '未知'}</Tag>
                <Tag color={STATUS_COLOR[order.status]}>{ORDER_STATUS_LABELS[order.status]}</Tag>
              </Space>
            }
            description={
              <>
                <div>订单号：{order.orderNo}</div>
                <div>顾客：{order.customerName}（{order.customerPhone}）</div>
                <div>配送地址：{order.deliveryAddress}</div>
                <div>
                  商家距顾客：{formatDistanceKm(order.merchantToCustomerDistanceKm)}
                  {order.riderToCustomerDistanceKm != null && (
                    <span>
                      　骑手距商家：{formatDistanceKm(order.riderToMerchantDistanceKm)}
                      　骑手距顾客：{formatDistanceKm(order.riderToCustomerDistanceKm)}
                    </span>
                  )}
                </div>
              </>
            }
          />
        </List.Item>
      )}
    />
  );
}
