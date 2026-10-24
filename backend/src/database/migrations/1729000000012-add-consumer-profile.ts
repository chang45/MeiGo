import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 消费者资料：联系电话与常用收货地址。
 * 经纬度字段复用 1729000000011 为 users 增加的 latitude/longitude。
 */
export class AddConsumerProfile1729000000012 implements MigrationInterface {
  name = 'AddConsumerProfile1729000000012';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "phone" character varying(20)`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "address" character varying(200)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "address"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phone"`);
  }
}
