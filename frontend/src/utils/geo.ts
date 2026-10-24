const EARTH_RADIUS_KM = 6371.0088;

export interface CityCenter {
  latitude: number;
  longitude: number;
}

export const CITY_CENTERS: Record<string, CityCenter> = {
  北京: { latitude: 39.9087, longitude: 116.4074 },
  上海: { latitude: 31.2304, longitude: 121.4737 },
  广州: { latitude: 23.1291, longitude: 113.2644 },
  深圳: { latitude: 22.5431, longitude: 114.0579 },
};

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

/** 估算两个坐标之间的直线距离（公里）。 */
export function distanceInKm(
  from: CityCenter,
  to: CityCenter,
): number {
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

/** 找距离当前坐标最近的服务城市。 */
export function nearestCity(latitude: number, longitude: number): { city: string; distanceKm: number } {
  const entries = Object.entries(CITY_CENTERS).map(([city, center]) => ({
    city,
    distanceKm: distanceInKm({ latitude, longitude }, center),
  }));
  return entries.sort((a, b) => a.distanceKm - b.distanceKm)[0];
}
