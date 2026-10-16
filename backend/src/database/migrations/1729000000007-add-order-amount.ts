import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 给订单增加金额字段，并写入演示数据。
 */
export class AddOrderAmount1729000000007 implements MigrationInterface {
  name = 'AddOrderAmount1729000000007';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "orders" ADD COLUMN "amount" numeric(10,2) NOT NULL DEFAULT 0');

    await queryRunner.query(`UPDATE "orders" SET amount = 26.8 WHERE merchant_id IS NULL`);
    await queryRunner.query(`
      UPDATE "orders" SET amount = CASE "order_no"
        WHEN 'MT20261016101' THEN 32.5
        WHEN 'MT20261016102' THEN 18.0
        WHEN 'MT20261016103' THEN 45.0
        WHEN 'MT20261016104' THEN 22.0
        ELSE 0
      END
      WHERE merchant_id IS NOT NULL
    `);

    const storeRows = (await queryRunner.query(
      'SELECT id, name FROM merchant WHERE owner_id = 2 LIMIT 1',
    )) as { id: number; name: string }[];
    const store = storeRows[0];
    if (store) {
      await queryRunner.query(
        `INSERT INTO "orders" ("order_no", "merchant_id", "merchant_name", "customer_name", "customer_phone", "delivery_address", "status", "rider_id", "accepted_at", "delivered_at", "amount")
         VALUES ('MT20261016201', $1, $2, '郑同学', '13800000031', 'G 区 1 栋 101', 'completed', 3, now(), now(), 38.5)`,
        [store.id, store.name],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "amount"');
  }
}
