import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 店铺管理增强：店铺营业状态、商品表，以及商家演示数据。
 */
export class AddStoreManagement1729000000006 implements MigrationInterface {
  name = 'AddStoreManagement1729000000006';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "merchant" ADD COLUMN "is_open" boolean NOT NULL DEFAULT true');

    await queryRunner.query(`
      CREATE TABLE "product" (
        "id" SERIAL NOT NULL,
        "merchant_id" integer NOT NULL,
        "name" character varying(100) NOT NULL,
        "price" numeric(10,2) NOT NULL DEFAULT 0,
        "description" character varying(500),
        "category" character varying(50),
        "stock" integer NOT NULL DEFAULT 0,
        "enabled" boolean NOT NULL DEFAULT true,
        "create_time" TIMESTAMP NOT NULL DEFAULT now(),
        "update_time" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_product" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query('CREATE INDEX "IDX_product_merchant_id" ON "product" ("merchant_id")');

    // 旧的骑手演示订单没有归属店铺，统一调整为“待取货”，保证骑手端仍可演示。
    await queryRunner.query(`UPDATE "orders" SET status = 'ready' WHERE merchant_id IS NULL AND status = 'pending'`);

    // 确保演示商家（users 表里 id=2 的 merchant）拥有一家已通过店铺。
    await queryRunner.query(`
      INSERT INTO "merchant" ("owner_id", "name", "contact_name", "phone", "address", "description", "status", "is_open")
      VALUES (2, '示例商家（大学城店）', '王老板', '13800000010', '大学城美食街 1 号', '校园里的示例店铺', 'approved', true)
      ON CONFLICT ("owner_id") DO NOTHING
    `);

    const storeRows = (await queryRunner.query(
      'SELECT id, name FROM merchant WHERE owner_id = 2 LIMIT 1',
    )) as { id: number; name: string }[];
    const store = storeRows[0];

    const products = [
      { name: '招牌黄焖鸡', price: 18.8, category: '主食', description: '微辣，配米饭', stock: 50 },
      { name: '番茄炒蛋盖饭', price: 15.0, category: '主食', description: '家常口味', stock: 40 },
      { name: '沙县蒸饺', price: 8.0, category: '小吃', description: '一份 10 只', stock: 60 },
      { name: '卤蛋', price: 2.5, category: '小吃', description: '入味卤蛋', stock: 100 },
      { name: '冰红茶', price: 3.5, category: '饮品', description: '500ml 瓶装', stock: 80 },
      { name: '米饭', price: 2.0, category: '主食', description: '一碗', stock: 200 },
    ];

    for (const product of products) {
      await queryRunner.query(
        `INSERT INTO "product" ("merchant_id", "name", "price", "description", "category", "stock", "enabled")
         VALUES ($1, $2, $3, $4, $5, $6, true)`,
        [store.id, product.name, product.price, product.description, product.category, product.stock],
      );
    }

    const orders = [
      { orderNo: 'MT20261016101', customerName: '陈同学', customerPhone: '13800000021', deliveryAddress: 'D 区 2 栋 301', status: 'pending' },
      { orderNo: 'MT20261016102', customerName: '刘同学', customerPhone: '13800000022', deliveryAddress: 'E 区 5 栋 602', status: 'pending' },
      { orderNo: 'MT20261016103', customerName: '周老师', customerPhone: '13800000023', deliveryAddress: '教师公寓 2 栋 1201', status: 'accepted' },
      { orderNo: 'MT20261016104', customerName: '吴同学', customerPhone: '13800000024', deliveryAddress: 'F 区 1 栋 403', status: 'ready' },
    ];

    for (const order of orders) {
      await queryRunner.query(
        `INSERT INTO "orders" ("order_no", "merchant_id", "merchant_name", "customer_name", "customer_phone", "delivery_address", "status")
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [order.orderNo, store.id, store.name, order.customerName, order.customerPhone, order.deliveryAddress, order.status],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "product"');
    await queryRunner.query('ALTER TABLE "merchant" DROP COLUMN "is_open"');
  }
}
