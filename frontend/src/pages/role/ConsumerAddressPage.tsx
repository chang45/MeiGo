import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Input, Select, Space, Typography, message } from 'antd';
import { AimOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { updateProfile } from '../../api/auth';
import { useAuthStore } from '../../store/auth';
import { fullAddress, useActiveLocation } from '../../store/location';
import { CAMPUS_NAME, CAMPUS_SPOTS, nearestSpot } from '../../utils/geo';

const { Title, Text } = Typography;

interface AddressFormValues {
  nickname: string;
  phone: string;
  spot: string;
  detail: string;
}

export default function ConsumerAddressPage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const { location } = useActiveLocation();
  const [form] = Form.useForm<AddressFormValues>();
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [source, setSource] = useState<'gps' | 'manual'>('manual');

  useEffect(() => {
    const spot = location?.spot ?? '一号宿舍楼';
    form.setFieldsValue({
      nickname: user?.nickname ?? '',
      phone: user?.phone ?? '',
      spot,
      detail: location?.detail ?? '',
    });
    setCoords(location ? { latitude: location.latitude, longitude: location.longitude } : CAMPUS_SPOTS[spot]);
    setSource(location?.source ?? 'manual');
  }, [form, location, user?.nickname, user?.phone]);

  const locate = () => {
    if (!navigator.geolocation) {
      message.error('当前浏览器不支持定位，请手动选择送达地点');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nearest = nearestSpot(position.coords.latitude, position.coords.longitude);
        setCoords({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        setSource('gps');
        form.setFieldsValue({ spot: nearest.spot });
        message.success(`已定位到${nearest.spot}`);
        setLocating(false);
      },
      () => {
        message.warning('定位失败，可以手动选择送达地点');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const save = async (values: AddressFormValues) => {
    const spotCenter = CAMPUS_SPOTS[values.spot];
    const center = source === 'gps' && coords ? coords : spotCenter;
    setSaving(true);
    try {
      const next = {
        campus: CAMPUS_NAME,
        spot: values.spot,
        detail: values.detail.trim(),
        latitude: center.latitude,
        longitude: center.longitude,
        source,
      };
      const updated = await updateProfile({
        nickname: values.nickname,
        phone: values.phone,
        address: fullAddress(next),
        latitude: center.latitude,
        longitude: center.longitude,
      });
      setUser(updated);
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
        message="设置校内送达地点后才能点餐"
        description="商家推荐、配送距离和订单地址都会使用这里保存的地点。"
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
            <Input maxLength={11} placeholder="配送员联系你时会使用" />
          </Form.Item>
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
          <Form.Item label="补充说明（楼栋 / 门牌）" name="detail">
            <Input.TextArea rows={2} maxLength={100} showCount placeholder="例如：3 栋 501 室" />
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
            {source === 'gps' ? '当前使用浏览器真实坐标估算距离' : '当前按所选地点中心估算距离'}
          </Text>
        </Form>
      </Card>
    </div>
  );
}
