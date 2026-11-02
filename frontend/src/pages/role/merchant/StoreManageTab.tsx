import { useState } from 'react';
import { Button, Descriptions, Form, Input, InputNumber, Modal, Space, Switch, Typography, message } from 'antd';
import { errorMessage, updateStore } from '../../../api/merchant';
import type { Merchant } from '../../../types/admin';

const { Text } = Typography;

interface StoreFormValues {
  name: string;
  contactName: string;
  phone: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  description?: string;
}

interface StoreManageTabProps {
  store: Merchant;
  onUpdated: (store: Merchant) => void;
}

export default function StoreManageTab({ store, onUpdated }: StoreManageTabProps) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<StoreFormValues>();

  const openEdit = () => {
    form.setFieldsValue({
      name: store.name,
      contactName: store.contactName,
      phone: store.phone,
      address: store.address,
      latitude: store.latitude,
      longitude: store.longitude,
      description: store.description ?? undefined,
    });
    setOpen(true);
  };

  const submit = async (values: StoreFormValues) => {
    setSaving(true);
    try {
      const updated = await updateStore(values);
      onUpdated(updated);
      setOpen(false);
      message.success('店铺信息已更新');
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const toggleOpen = async (isOpen: boolean) => {
    try {
      const updated = await updateStore({ isOpen });
      onUpdated(updated);
      message.success(isOpen ? '店铺已开始营业' : '店铺已休息');
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  return (
    <>
      <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small">
        <Descriptions.Item label="店铺名称">{store.name}</Descriptions.Item>
        <Descriptions.Item label="营业状态">
          <Space>
            <Switch checked={store.isOpen} onChange={(value) => void toggleOpen(value)} />
            <Text type={store.isOpen ? 'success' : 'secondary'}>
              {store.isOpen ? '营业中' : '休息中'}
            </Text>
          </Space>
        </Descriptions.Item>
        <Descriptions.Item label="联系人">{store.contactName}</Descriptions.Item>
        <Descriptions.Item label="联系电话">{store.phone}</Descriptions.Item>
        <Descriptions.Item label="所在校园">{store.campus ?? '未知'}</Descriptions.Item>
        <Descriptions.Item label="店铺坐标">
          {store.latitude != null && store.longitude != null
            ? `${store.latitude}, ${store.longitude}`
            : '未填写'}
        </Descriptions.Item>
        <Descriptions.Item label="店铺地址" span={2}>
          {store.address}
        </Descriptions.Item>
        <Descriptions.Item label="店铺简介" span={2}>
          {store.description || '暂无简介'}
        </Descriptions.Item>
      </Descriptions>
      <Button type="primary" style={{ marginTop: 16 }} onClick={openEdit}>
        编辑店铺资料
      </Button>

      <Modal
        title="编辑店铺资料"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="店铺名称" rules={[{ required: true, message: '请输入店铺名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="contactName" label="联系人" rules={[{ required: true, message: '请输入联系人' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="联系电话" rules={[{ required: true, message: '请输入联系电话' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="address" label="店铺地址" rules={[{ required: true, message: '请输入店铺地址' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="latitude" label="店铺纬度" extra="用于计算距离，选填">
            <InputNumber style={{ width: '100%' }} placeholder="如 31.2304" min={-90} max={90} step={0.0001} />
          </Form.Item>
          <Form.Item name="longitude" label="店铺经度" extra="用于计算距离，选填">
            <InputNumber style={{ width: '100%' }} placeholder="如 121.4737" min={-180} max={180} step={0.0001} />
          </Form.Item>
          <Form.Item name="description" label="店铺简介">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
