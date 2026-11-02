interface Coordinates {
  latitude: number;
  longitude: number;
}

/** 长春理工大学校内可配送地点中心坐标。 */
const CAMPUS_SPOTS: Record<string, Coordinates> = {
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

/** 根据地址文本匹配校内地点坐标；匹配不到返回 null。 */
export function resolveSpotCoordinates(address: string | null | undefined): Coordinates | null {
  if (!address) {
    return null;
  }
  for (const [spot, center] of Object.entries(CAMPUS_SPOTS)) {
    if (address.includes(spot)) {
      return center;
    }
  }
  return null;
}
