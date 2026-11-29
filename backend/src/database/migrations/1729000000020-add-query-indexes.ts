import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 为订单列表、骑手抢单和骑手审核补充查询索引。
 */
export class AddQueryIndexes1729000000020 implements MigrationInterface {
  name = 'AddQueryIndexes1729000000020';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_orders_merchant_status_time"
       ON "orders" ("merchant_id", "status", "create_time" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_orders_rider_status"
       ON "orders" ("rider_id", "status")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_orders_status_rider"
       ON "orders" ("status", "rider_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_users_role_status"
       ON "users" ("role", "status")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_users_role_status"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_orders_status_rider"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_orders_rider_status"');
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_orders_merchant_status_time"');
  }
}
