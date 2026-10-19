import type { ValueTransformer } from 'typeorm';

/**
 * PostgreSQL 的 numeric 列读取时返回字符串，这里统一转成 number；
 * null 保持 null，供经纬度这类可空数值列复用。
 */
export const nullableFloatTransformer: ValueTransformer = {
  to: (value: number | null) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};

const EARTH_RADIUS_KM = 6371.0088;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * 使用球面距离公式估算两个坐标之间的直线距离。
 * 返回公里数；任一坐标缺失时返回 null。
 */
export function distanceInKm(
  fromLatitude: number | null | undefined,
  fromLongitude: number | null | undefined,
  toLatitude: number | null | undefined,
  toLongitude: number | null | undefined,
): number | null {
  if (
    fromLatitude == null ||
    fromLongitude == null ||
    toLatitude == null ||
    toLongitude == null
  ) {
    return null;
  }

  const latitudeDelta = toRadians(toLatitude - fromLatitude);
  const longitudeDelta = toRadians(toLongitude - fromLongitude);
  const fromLatitudeRadians = toRadians(fromLatitude);
  const toLatitudeRadians = toRadians(toLatitude);

  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitudeRadians) *
      Math.cos(toLatitudeRadians) *
      Math.sin(longitudeDelta / 2) ** 2;

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

/** 四舍五入到两位小数，方便接口稳定输出。 */
export function roundDistance(km: number | null): number | null {
  return km == null ? null : Math.round(km * 100) / 100;
}
