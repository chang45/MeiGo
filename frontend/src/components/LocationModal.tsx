import { useEffect, useState } from 'react';
import { Alert, Button, Divider, Form, Input, Modal, Select, Space, Typography, message } from 'antd';
import { AimOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { updateProfile } from '../api/auth';
import { useAuthStore } from '../store/auth';
import { useLocationStore } from '../store/location';
import { CITY_CENTERS, nearestCity } from '../utils/geo';

const { Text } = Typography;

interface LocationFormValues {
  city: string;
  address: string;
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
  const location = useLocationStore((state) => state.location);
  const setLocation = useLocationStore((state) => state.setLocation);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    if (!open) {
      return;
    }
    const fallbackCity = location?.city ?? '上海';
    form.setFieldsValue({
      city: fallbackCity,
      address: location?.address ?? '',
    });
    setCoords(
      location
        ? { latitude: location.latitude, longitude: location.longitude }
        : CITY_CENTERS[fallbackCity],
    );
    setSource(location?.source ?? 'manual');
  }, [open, location, form]);

  const locate = () => {
    if (!navigator.geolocation) {
      message.error('当前浏览器不支持定位，请手动选择城市和地址');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearest = nearestCity(latitude, longitude);
        setCoords({ latitude, longitude });
        setSource('gps');
        form.setFieldsValue({
          city: nearest.city,
          address: form.getFieldValue('address') || `${nearest.city}当前位置（请补充门牌号）`,
        });
        message.success(`定位成功，已匹配到${nearest.city}`);
        setLocating(false);
      },
      (error) => {
        const text =
          error.code === error.PERMISSION_DENIED
            ? '你没有允许定位权限，可以手动选择城市和填写地址'
            : '定位失败，请检查定位服务后重试';
        message.warning(text);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  };

  const save = async (values: LocationFormValues) => {
    const center = coords ?? CITY_CENTERS[values.city];
    const address = values.address.trim();
    if (!address) {
      message.error('请填写能送达的详细地址');
      return;
    }
    setLocation({
      city: values.city,
      address,
      latitude: center.latitude,
      longitude: center.longitude,
      source,
    });
    if (user?.role === 'consumer') {
      try {
        const updated = await updateProfile({
          address,
          latitude: center.latitude,
          longitude: center.longitude,
        });
        setUser(updated);
      } catch {
        // 位置已保存在本地，网络异常时不影响继续浏览。
      }
    }
    message.success('收货位置已保存，正在为你推荐附近商家');
    onClose();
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
        message="先确认位置，再为你推荐可以送达的商家"
        description="定位用于估算商家距离。保存详细地址后就可以点餐。"
        style={{ marginBottom: 16 }}
      />
      <Button block size="large" icon={<AimOutlined />} loading={locating} onClick={locate}>
        使用浏览器当前位置
      </Button>
      <Divider plain>或手动填写</Divider>
      <Form<LocationFormValues> form={form} layout="vertical" onFinish={save}>
        <Form.Item label="城市" name="city" rules={[{ required: true, message: '请选择城市' }]}>
          <Select
            options={Object.keys(CITY_CENTERS).map((city) => ({ value: city, label: city }))}
            onChange={(city) => {
              setCoords(CITY_CENTERS[city]);
              setSource('manual');
            }}
          />
        </Form.Item>
        <Form.Item
          label="详细收货地址"
          name="address"
          rules={[{ required: true, message: '请填写楼栋、门牌号等详细地址' }]}
        >
          <Input placeholder="例如：杨浦区国定路 335 号 3 号楼 501" maxLength={200} />
        </Form.Item>
        <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
          {source === 'gps'
            ? '已使用浏览器定位，距离按真实坐标估算。'
            : '手动选择城市时按城市中心估算距离。'}
        </Text>
        <Button type="primary" htmlType="submit" block size="large">
          保存并查看附近商家
        </Button>
      </Form>
    </Modal>
  );
}
