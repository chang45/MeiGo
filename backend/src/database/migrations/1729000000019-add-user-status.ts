import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 为 users 表增加账号审核状态字段，用于骑手注册审核。
 */
export class AddUserStatus1729000000019 implements MigrationInterface {
  name = 'AddUserStatus1729000000019';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "status" character varying(20) NOT NULL DEFAULT 'approved'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "reject_reason" character varying(200)`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "reviewed_at" TIMESTAMP`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "reviewed_at"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "reject_reason"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "status"`);
  }
}
