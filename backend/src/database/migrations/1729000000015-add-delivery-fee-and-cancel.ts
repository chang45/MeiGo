import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 配送费与起送价：给商家补充起送价、配送费，给订单补充费用明细与配送估算字段。
 * 同时订单状态机新增 cancelled（待接单可取消）。
 */
export class AddDeliveryFeeAndCancel1729000000015 implements MigrationInterface {
  name = 'AddDeliveryFeeAndCancel1729000000015';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "merchant" ADD COLUMN "min_order_amount" numeric(10,2) NOT NULL DEFAULT 20`,
    );
    await queryRunner.query(
      `ALTER TABLE "merchant" ADD COLUMN "delivery_fee" numeric(10,2) NOT NULL DEFAULT 3`,
    );
    await queryRunner.query(
      `UPDATE "merchant" SET
         "min_order_amount" = CASE
           WHEN "category" IN ('超市便利', '买药') THEN 15
           WHEN "category" = '到店美食' THEN 30
           ELSE 20 END,
         "delivery_fee" = CASE
           WHEN "category" = '超市便利' THEN 2
           ELSE 3 END`,
    );

    await queryRunner.query(
      `ALTER TABLE "orders" ADD COLUMN "delivery_fee" numeric(10,2) NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `ALTER TABLE "orders" ADD COLUMN "route_distance_km" numeric(6,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "orders" ADD COLUMN "eta_minutes" integer`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "eta_minutes"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "route_distance_km"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "delivery_fee"`);
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "delivery_fee"`);
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "min_order_amount"`);
  }
}
