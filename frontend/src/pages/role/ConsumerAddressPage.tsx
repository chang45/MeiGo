import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Input, Select, Space, Typography, message } from 'antd';
import { AimOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { updateProfile } from '../../api/auth';
import { useAuthStore } from '../../store/auth';
import { useLocationStore } from '../../store/location';
import { CITY_CENTERS, nearestCity } from '../../utils/geo';

const { Title, Text } = Typography;

interface AddressFormValues {
  nickname: string;
  phone: string;
  city: string;
  address: string;
}

export default function ConsumerAddressPage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const location = useLocationStore((state) => state.location);
  const setLocation = useLocationStore((state) => state.setLocation);
  const [form] = Form.useForm<AddressFormValues>();
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [source, setSource] = useState<'gps' | 'manual'>('manual');

  useEffect(() => {
    const city = location?.city ?? '上海';
    form.setFieldsValue({
      nickname: user?.nickname ?? '',
      phone: user?.phone ?? '',
      city,
      address: location?.address ?? user?.address ?? '',
    });
    setCoords(
      location
        ? { latitude: location.latitude, longitude: location.longitude }
        : CITY_CENTERS[city],
    );
    setSource(location?.source ?? 'manual');
  }, [form, location, user?.address, user?.nickname, user?.phone]);

  const locate = () => {
    if (!navigator.geolocation) {
      message.error('当前浏览器不支持定位，请手动选择城市');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nearest = nearestCity(position.coords.latitude, position.coords.longitude);
        setCoords({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        setSource('gps');
        form.setFieldsValue({ city: nearest.city });
        message.success(`已定位到${nearest.city}，请补充门牌号`);
        setLocating(false);
      },
      () => {
        message.warning('定位失败，可以手动选择城市和填写地址');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const save = async (values: AddressFormValues) => {
    const center = coords ?? CITY_CENTERS[values.city];
    setSaving(true);
    try {
      const updated = await updateProfile({
        nickname: values.nickname,
        phone: values.phone,
        address: values.address,
        latitude: center.latitude,
        longitude: center.longitude,
      });
      setUser(updated);
      setLocation({
        city: values.city,
        address: values.address,
        latitude: center.latitude,
        longitude: center.longitude,
        source,
      });
      message.success('收货位置与联系方式已保存');
    } catch (error) {
      message.error(error instanceof Error ? error.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="consumer-address-page">
      <Alert
        type="info"
        showIcon
        message="设置收货位置后才能点餐"
        description="门店推荐、配送距离和订单地址都会使用这里保存的位置。"
        style={{ marginBottom: 20 }}
      />
      <Card className="workspace-card address-card">
        <Title level={4}>收货信息</Title>
        <Text type="secondary">保存后会自动同步到本机浏览器和你的账号。</Text>
        <Form<AddressFormValues> form={form} layout="vertical" onFinish={save} className="address-form">
          <Form.Item label="昵称" name="nickname" rules={[{ required: true, message: '请填写昵称' }]}>
            <Input maxLength={20} />
          </Form.Item>
          <Form.Item
            label="联系电话"
            name="phone"
            rules={[
              { required: true, message: '请填写联系电话' },
              { pattern: /^1\d{10}$/, message: '请输入正确的手机号' },
            ]}
          >
            <Input maxLength={11} placeholder="骑手联系你时会使用" />
          </Form.Item>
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
            <Input.TextArea rows={3} maxLength={200} showCount placeholder="例如：杨浦区国定路 335 号 3 号楼 501" />
          </Form.Item>
          <Space wrap>
            <Button icon={<AimOutlined />} loading={locating} onClick={locate}>
              使用浏览器定位
            </Button>
            <Button type="primary" htmlType="submit" loading={saving} icon={<EnvironmentOutlined />}>
              保存收货位置
            </Button>
          </Space>
          <Text type="secondary" className="address-source-tip">
            {source === 'gps' ? '当前使用浏览器真实坐标估算距离' : '当前按所选城市中心估算距离'}
          </Text>
        </Form>
      </Card>
    </div>
  );
}
