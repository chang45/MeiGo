import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 给演示订单和演示店铺的地址补充城市信息，便于城市识别。
 */
export class CityAddresses1729000000008 implements MigrationInterface {
  name = 'CityAddresses1729000000008';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "orders" SET "delivery_address" = CASE "order_no"
        WHEN 'MT20261016001' THEN '北京市朝阳区 A 区 3 栋 501'
        WHEN 'MT20261016002' THEN '上海市杨浦区 B 区 6 栋 202'
        WHEN 'MT20261016003' THEN '广州市天河区教师公寓 1 栋 801'
        WHEN 'MT20261016004' THEN '深圳市南山区 C 区 9 栋 1103'
        WHEN 'MT20261016101' THEN '北京市海淀区 D 区 2 栋 301'
        WHEN 'MT20261016102' THEN '上海市徐汇区 E 区 5 栋 602'
        WHEN 'MT20261016103' THEN '广州市越秀区教师公寓 2 栋 1201'
        WHEN 'MT20261016104' THEN '深圳市福田区 F 区 1 栋 403'
        WHEN 'MT20261016201' THEN '深圳市南山区 G 区 1 栋 101'
        ELSE "delivery_address"
      END
    `);

    await queryRunner.query(`
      UPDATE "merchant" SET "address" = '上海市杨浦区大学城美食街 1 号'
      WHERE "owner_id" = 2
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 演示数据，无需回滚地址文本
  }
}
