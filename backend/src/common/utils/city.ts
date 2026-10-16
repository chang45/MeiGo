export type City = '北京' | '上海' | '广州' | '深圳';

const CITY_KEYWORDS: { city: City; keywords: string[] }[] = [
  {
    city: '北京',
    keywords: ['北京', '朝阳', '海淀', '东城', '西城', '丰台', '石景山', '通州', '昌平', '大兴', '顺义', '房山'],
  },
  {
    city: '上海',
    keywords: ['上海', '浦东', '黄浦', '徐汇', '静安', '长宁', '普陀', '虹口', '杨浦', '闵行', '宝山', '嘉定', '松江'],
  },
  {
    city: '广州',
    keywords: ['广州', '天河', '越秀', '海珠', '荔湾', '白云', '黄埔', '番禺', '花都', '南沙', '增城'],
  },
  {
    city: '深圳',
    keywords: ['深圳', '南山', '福田', '罗湖', '宝安', '龙岗', '龙华', '盐田', '坪山', '光明'],
  },
];

/**
 * 根据地址文本识别所属城市（北上广深），无法识别返回 null。
 */
export function detectCity(address: string | null | undefined): City | null {
  if (!address) {
    return null;
  }
  const text = address.trim();
  for (const { city, keywords } of CITY_KEYWORDS) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return city;
    }
  }
  return null;
}
