/** 把接口返回的公里数转换成适合订单卡片展示的短文本。 */
export function formatDistanceKm(distanceKm: number | null | undefined): string {
  if (distanceKm == null) {
    return '位置未知';
  }
  if (distanceKm < 1) {
    return `约 ${Math.max(10, Math.round((distanceKm * 1000) / 10) * 10)} 米`;
  }
  return `约 ${distanceKm.toFixed(1)} 公里`;
}
