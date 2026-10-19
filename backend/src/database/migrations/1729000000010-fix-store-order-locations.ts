import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 修正演示订单的店铺归属与配送位置。
 *
 * 沙县小吃位于上海杨浦，店内订单必须来自同一城市，避免出现
 * “上海店铺接收广州顾客订单”的矛盾数据。
 */
export class FixStoreOrderLocations1729000000010 implements MigrationInterface {
  name = 'FixStoreOrderLocations1729000000010';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "orders" SET
        "delivery_address" = CASE "order_no"
          WHEN 'MT20261016101' THEN '上海市杨浦区国定路 335 号 5 号楼 202 室'
          WHEN 'MT20261016102' THEN '上海市杨浦区四平路 1230 号 6 栋 602 室'
          WHEN 'MT20261016103' THEN '上海市杨浦区邯郸路 220 号教师公寓 2 栋 1201 室'
          WHEN 'MT20261016104' THEN '上海市杨浦区淞沪路 77 号 1 栋 403 室'
          WHEN 'MT20261016201' THEN '上海市杨浦区武川路 78 号 1 栋 101 室'
          ELSE "delivery_address"
        END,
        "delivery_latitude" = CASE "order_no"
          WHEN 'MT20261016101' THEN 31.3020
          WHEN 'MT20261016102' THEN 31.2750
          WHEN 'MT20261016103' THEN 31.2982
          WHEN 'MT20261016104' THEN 31.3042
          WHEN 'MT20261016201' THEN 31.3028
          ELSE "delivery_latitude"
        END,
        "delivery_longitude" = CASE "order_no"
          WHEN 'MT20261016101' THEN 121.5105
          WHEN 'MT20261016102' THEN 121.5190
          WHEN 'MT20261016103' THEN 121.5054
          WHEN 'MT20261016104' THEN 121.5189
          WHEN 'MT20261016201' THEN 121.5088
          ELSE "delivery_longitude"
        END
      WHERE "merchant_id" = (
        SELECT "id" FROM "merchant" WHERE "owner_id" = 2 LIMIT 1
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 演示数据修正无需回滚。
  }
}
