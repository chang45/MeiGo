import { useEffect, useState } from 'react';
import { Alert, Button, Divider, Form, Input, Modal, Select, Space, Typography, message } from 'antd';
import { AimOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useActiveLocation } from '../store/location';
import { CAMPUS_NAME, CAMPUS_SPOTS, nearestSpot } from '../utils/geo';

const { Text } = Typography;

interface LocationFormValues {
  spot: string;
  detail: string;
}

interface LocationModalProps {
  open: boolean;
  onClose: () => void;
}

export default function LocationModal({ open, onClose }: LocationModalProps) {
  const [form] = Form.useForm<LocationFormValues>();
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [source, setSource] = useState<'gps' | 'manual'>('manual');
  const { location, setLocation } = useActiveLocation();

  useEffect(() => {
    if (!open) {
      return;
    }
    const fallbackSpot = location?.spot ?? '一号宿舍楼';
    form.setFieldsValue({
      spot: fallbackSpot,
      detail: location?.detail ?? '',
    });
    setCoords(
      location
        ? { latitude: location.latitude, longitude: location.longitude }
        : CAMPUS_SPOTS[fallbackSpot],
    );
    setSource(location?.source ?? 'manual');
  }, [open, location, form]);

  const locate = () => {
    if (!navigator.geolocation) {
      message.error('当前浏览器不支持定位，请手动选择送达地点');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearest = nearestSpot(latitude, longitude);
        setCoords({ latitude, longitude });
        setSource('gps');
        form.setFieldsValue({ spot: nearest.spot });
        message.success(`定位成功，已匹配到${nearest.spot}`);
        setLocating(false);
      },
      (error) => {
        const text =
          error.code === error.PERMISSION_DENIED
            ? '你没有允许定位权限，可以手动选择送达地点'
            : '定位失败，请检查定位服务后重试';
        message.warning(text);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  };

  const save = async (values: LocationFormValues) => {
    const spotCenter = CAMPUS_SPOTS[values.spot];
    const center = source === 'gps' && coords ? coords : spotCenter;
    const detail = values.detail.trim();
    try {
      await setLocation({
        campus: CAMPUS_NAME,
        spot: values.spot,
        detail,
        latitude: center.latitude,
        longitude: center.longitude,
        source,
      });
      message.success('收货位置已保存，正在为你推荐校内商家');
      onClose();
    } catch (error) {
      message.error(error instanceof Error ? error.message : '保存失败');
    }
  };

  return (
    <Modal
      open={open}
      title={
        <Space>
          <EnvironmentOutlined />
          设置收货位置
        </Space>
      }
      footer={null}
      onCancel={onClose}
      forceRender
    >
      <Alert
        type="info"
        showIcon
        message="选择校内送达地点，为你推荐可配送的商家"
        description="校园外卖只配送校内及周边，距离按直线估算。"
        style={{ marginBottom: 16 }}
      />
      <Button block size="large" icon={<AimOutlined />} loading={locating} onClick={locate}>
        使用浏览器当前位置
      </Button>
      <Divider plain>或手动选择</Divider>
      <Form<LocationFormValues> form={form} layout="vertical" onFinish={save}>
        <Form.Item label="学校">
          <Text strong>{CAMPUS_NAME}</Text>
        </Form.Item>
        <Form.Item label="送达地点" name="spot" rules={[{ required: true, message: '请选择送达地点' }]}>
          <Select
            options={Object.keys(CAMPUS_SPOTS).map((spot) => ({ value: spot, label: spot }))}
            onChange={(spot) => {
              setCoords(CAMPUS_SPOTS[spot]);
              setSource('manual');
            }}
          />
        </Form.Item>
        <Form.Item label="补充说明（楼栋 / 门牌，选填）" name="detail">
          <Input placeholder="例如：3 栋 501 室" maxLength={50} />
        </Form.Item>
        <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
          {source === 'gps'
            ? '已使用浏览器定位，距离按真实坐标估算。'
            : '手动选择时按所选地点中心估算距离。'}
        </Text>
        <Button type="primary" htmlType="submit" block size="large">
          保存并查看校内商家
        </Button>
      </Form>
    </Modal>
  );
}
