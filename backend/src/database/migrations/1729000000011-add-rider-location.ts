import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 记录骑手位置，用于估算骑手到商家、顾客的距离。
 * 演示骑手位于上海杨浦大学城附近。
 */
export class AddRiderLocation1729000000011 implements MigrationInterface {
  name = 'AddRiderLocation1729000000011';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "latitude" numeric(9,6)`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "longitude" numeric(9,6)`);
    await queryRunner.query(`
      UPDATE "users"
      SET "latitude" = 31.2798, "longitude" = 121.5146
      WHERE "username" = 'rider'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "longitude"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "latitude"`);
  }
}
