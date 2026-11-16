import { useEffect } from 'react';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { updateProfile } from '../../api/auth';
import { useAuthStore } from '../../store/auth';

const { Title, Text } = Typography;

interface ProfileFormValues {
  nickname: string;
  phone: string;
}

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [form] = Form.useForm<ProfileFormValues>();

  useEffect(() => {
    form.setFieldsValue({
      nickname: user?.nickname ?? '',
      phone: user?.phone ?? '',
    });
  }, [form, user?.nickname, user?.phone]);

  const save = async (values: ProfileFormValues) => {
    try {
      const updated = await updateProfile({
        nickname: values.nickname,
        phone: (values.phone ?? '').trim(),
      });
      setUser(updated);
      message.success('个人资料已保存');
    } catch (error) {
      message.error(error instanceof Error ? error.message : '保存失败');
    }
  };

  return (
    <Card className="workspace-card" style={{ maxWidth: 560 }}>
      <Title level={4}>个人资料</Title>
      <Text type="secondary">联系电话会用于账号与订单联系，修改后立即生效。</Text>
      <Form<ProfileFormValues>
        form={form}
        layout="vertical"
        onFinish={save}
        style={{ marginTop: 20 }}
      >
        <Form.Item label="账号">
          <Input value={user?.username ?? ''} disabled />
        </Form.Item>
        <Form.Item
          label="昵称"
          name="nickname"
          rules={[{ required: true, message: '请填写昵称' }]}
        >
          <Input maxLength={20} />
        </Form.Item>
        <Form.Item
          label="联系电话"
          name="phone"
          rules={[{ pattern: /^1\d{10}$/, message: '请输入正确的手机号' }]}
        >
          <Input maxLength={11} placeholder="订单联系时会使用" />
        </Form.Item>
        <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
          保存
        </Button>
      </Form>
    </Card>
  );
}
