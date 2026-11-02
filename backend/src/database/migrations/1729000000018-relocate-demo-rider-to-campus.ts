import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 把演示骑手位置从上海迁到长春理工大学，确保骑手能看到校内可抢订单。
 */
export class RelocateDemoRiderToCampus1729000000018 implements MigrationInterface {
  name = 'RelocateDemoRiderToCampus1729000000018';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "users"
      SET "latitude" = 43.8358, "longitude" = 125.2950
      WHERE "username" = 'rider'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "users"
      SET "latitude" = 31.2798, "longitude" = 121.5146
      WHERE "username" = 'rider'
    `);
  }
}
