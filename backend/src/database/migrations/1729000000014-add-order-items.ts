import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 消费者下单：记录下单用户与订单明细。
 */
export class AddOrderItems1729000000014 implements MigrationInterface {
  name = 'AddOrderItems1729000000014';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "orders" ADD COLUMN "customer_user_id" integer`);
    await queryRunner.query(`
      CREATE TABLE "order_item" (
        "id" SERIAL NOT NULL,
        "order_id" integer NOT NULL,
        "product_id" integer,
        "product_name" character varying(100) NOT NULL,
        "price" numeric(10,2) NOT NULL,
        "quantity" integer NOT NULL DEFAULT 1,
        "create_time" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_order_item" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_order_item_order_id" ON "order_item" ("order_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_orders_customer_user_id" ON "orders" ("customer_user_id")`);

    // 演示消费者资料，便于首次打开页面就能完成下单流程。
    await queryRunner.query(`
      UPDATE "users" SET
        "phone" = COALESCE("phone", '13800000000'),
        "address" = COALESCE("address", '上海市杨浦区国定路 335 号'),
        "latitude" = COALESCE("latitude", 31.3020),
        "longitude" = COALESCE("longitude", 121.5105)
      WHERE "username" = 'consumer'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_orders_customer_user_id"`);
    await queryRunner.query(`DROP INDEX "IDX_order_item_order_id"`);
    await queryRunner.query(`DROP TABLE "order_item"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "customer_user_id"`);
  }
}
