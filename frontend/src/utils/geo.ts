export interface Coordinates {
  latitude: number;
  longitude: number;
}

export const CAMPUS_NAME = '长春理工大学';

/** 长春理工大学校内可配送地点中心坐标。 */
export const CAMPUS_SPOTS: Record<string, Coordinates> = {
  一号宿舍楼: { latitude: 43.837, longitude: 125.2975 },
  二号宿舍楼: { latitude: 43.835, longitude: 125.298 },
  三号宿舍楼: { latitude: 43.8342, longitude: 125.2958 },
  四号宿舍楼: { latitude: 43.833, longitude: 125.2975 },
  一食堂: { latitude: 43.8362, longitude: 125.2955 },
  二食堂: { latitude: 43.8348, longitude: 125.2968 },
  图书馆: { latitude: 43.8358, longitude: 125.2948 },
  第一教学楼: { latitude: 43.8345, longitude: 125.2938 },
  第二教学楼: { latitude: 43.8352, longitude: 125.293 },
  体育场: { latitude: 43.8368, longitude: 125.293 },
  校医院: { latitude: 43.8338, longitude: 125.294 },
  南门: { latitude: 43.8328, longitude: 125.295 },
};

const EARTH_RADIUS_KM = 6371.0088;

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

/** 估算两个坐标之间的直线距离（公里）。 */
export function distanceInKm(from: Coordinates, to: Coordinates): number {
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

/** 找距离当前坐标最近的校内地点。 */
export function nearestSpot(latitude: number, longitude: number): { spot: string; distanceKm: number } {
  const entries = Object.entries(CAMPUS_SPOTS).map(([spot, center]) => ({
    spot,
    distanceKm: distanceInKm({ latitude, longitude }, center),
  }));
  return entries.sort((a, b) => a.distanceKm - b.distanceKm)[0];
}
