export type Campus = '长春理工大学';

const CAMPUS_KEYWORDS: { campus: Campus; keywords: string[] }[] = [
  {
    campus: '长春理工大学',
    keywords: ['长春理工', '理工大学', '卫星路', '南湖校区', '东校区', '西校区'],
  },
];

/** 根据地址文本识别所属校园，无法识别返回 null。 */
export function detectCampus(address: string | null | undefined): Campus | null {
  if (!address) {
    return null;
  }
  const text = address.trim();
  for (const { campus, keywords } of CAMPUS_KEYWORDS) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return campus;
    }
  }
  return null;
}
