import { roundDistance } from './geo';

/** 城市道路绕行系数：用直线距离估算实际配送路线距离。 */
const ROAD_FACTOR = 1.4;

/** 按直线距离估算配送路线距离（公里）；坐标缺失时返回 null。 */
export function estimateRouteDistanceKm(straightKm: number | null | undefined): number | null {
  if (straightKm == null) {
    return null;
  }
  return roundDistance(straightKm * ROAD_FACTOR);
}
