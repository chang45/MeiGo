/**
 * PostgreSQL 的 timestamp without time zone 在本项目中按 UTC 写入。
 * node-postgres 默认会把读出的值当成本机时间，导致接口时间比实际早 8 小时。
 * 这里统一按 UTC 解析，前端再按浏览器所在时区展示。
 */
interface PgTypes {
  setTypeParser: (oid: number, parser: (value: string) => unknown) => void;
}

const TIMESTAMP_OID = 1114;
let installed = false;

export function useUtcTimestampParsing(): void {
  if (installed) {
    return;
  }
  // pg 没有随包提供类型声明，这里只声明用到的部分。
  const { types } = require('pg') as { types: PgTypes };
  types.setTypeParser(TIMESTAMP_OID, (value: string) =>
    new Date(value.replace(' ', 'T') + 'Z'),
  );
  installed = true;
}
