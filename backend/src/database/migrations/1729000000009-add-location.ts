import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 给商家和订单补充经纬度，并回填演示数据的坐标。
 */
export class AddLocation1729000000009 implements MigrationInterface {
  name = 'AddLocation1729000000009';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "merchant" ADD COLUMN "latitude" numeric(9,6)`);
    await queryRunner.query(`ALTER TABLE "merchant" ADD COLUMN "longitude" numeric(9,6)`);
    await queryRunner.query(`ALTER TABLE "orders" ADD COLUMN "delivery_latitude" numeric(9,6)`);
    await queryRunner.query(`ALTER TABLE "orders" ADD COLUMN "delivery_longitude" numeric(9,6)`);

    // 演示商家位于上海市杨浦区大学城美食街。
    await queryRunner.query(
      `UPDATE "merchant" SET "latitude" = 31.2708, "longitude" = 121.5231 WHERE "owner_id" = 2`,
    );

    await queryRunner.query(`
      UPDATE "orders" SET
        "delivery_latitude" = CASE "order_no"
          WHEN 'MT20261016001' THEN 39.9219
          WHEN 'MT20261016002' THEN 31.2708
          WHEN 'MT20261016003' THEN 23.1247
          WHEN 'MT20261016004' THEN 22.5333
          WHEN 'MT20261016101' THEN 39.9593
          WHEN 'MT20261016102' THEN 31.1882
          WHEN 'MT20261016103' THEN 23.1291
          WHEN 'MT20261016104' THEN 22.5405
          WHEN 'MT20261016201' THEN 22.5333
        END,
        "delivery_longitude" = CASE "order_no"
          WHEN 'MT20261016001' THEN 116.4402
          WHEN 'MT20261016002' THEN 121.5231
          WHEN 'MT20261016003' THEN 113.3610
          WHEN 'MT20261016004' THEN 113.9300
          WHEN 'MT20261016101' THEN 116.2985
          WHEN 'MT20261016102' THEN 121.4367
          WHEN 'MT20261016103' THEN 113.2644
          WHEN 'MT20261016104' THEN 114.0531
          WHEN 'MT20261016201' THEN 113.9300
        END
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "longitude"`);
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "latitude"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "delivery_longitude"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "delivery_latitude"`);
  }
}
