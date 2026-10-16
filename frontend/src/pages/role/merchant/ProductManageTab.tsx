import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Table,
  message,
} from 'antd';
import type { TableColumnsType } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import {
  createProduct,
  deleteProduct,
  errorMessage,
  fetchProducts,
  updateProduct,
  type ProductInput,
} from '../../../api/merchant';
import type { Product } from '../../../types/admin';

export default function ProductManageTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<ProductInput>();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setProducts(await fetchProducts());
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ enabled: true, stock: 0 });
    setOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    form.setFieldsValue({
      name: product.name,
      price: product.price,
      category: product.category ?? undefined,
      description: product.description ?? undefined,
      stock: product.stock,
      enabled: product.enabled,
    });
    setOpen(true);
  };

  const submit = async (values: ProductInput) => {
    setSaving(true);
    try {
      if (editing) {
        await updateProduct(editing.id, values);
      } else {
        await createProduct(values);
      }
      message.success(editing ? '商品已更新' : '商品已新增');
      setOpen(false);
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async (product: Product, enabled: boolean) => {
    try {
      await updateProduct(product.id, { enabled });
      message.success(enabled ? '已上架' : '已下架');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  const remove = async (id: number) => {
    try {
      await deleteProduct(id);
      message.success('商品已删除');
      await load();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  const columns: TableColumnsType<Product> = [
    { title: '商品名称', dataIndex: 'name', key: 'name' },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (value: number) => `¥${value.toFixed(2)}`,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      render: (value: string | null) => value || '—',
    },
    { title: '库存', dataIndex: 'stock', key: 'stock' },
    {
      title: '上架',
      dataIndex: 'enabled',
      key: 'enabled',
      render: (enabled: boolean, record: Product) => (
        <Switch checked={enabled} onChange={(value) => void toggleEnabled(record, value)} />
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: unknown, record: Product) => (
        <Space>
          <Button size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除该商品？" onConfirm={() => void remove(record.id)}>
            <Button size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          新增商品
        </Button>
      </div>
      <Table rowKey="id" loading={loading} dataSource={products} columns={columns} pagination={false} size="middle" />

      <Modal
        title={editing ? '编辑商品' : '新增商品'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="商品名称" rules={[{ required: true, message: '请输入商品名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="price" label="价格" rules={[{ required: true, message: '请输入价格' }]}>
            <InputNumber min={0} step={0.1} precision={2} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="category" label="分类">
            <Input />
          </Form.Item>
          <Form.Item name="stock" label="库存">
            <InputNumber min={0} precision={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="enabled" label="上架" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="description" label="简介">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
