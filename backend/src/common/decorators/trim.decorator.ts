import { Transform } from 'class-transformer';

/** 去除字符串首尾空白，让仅含空格的输入无法通过非空校验。 */
export function Trim(): PropertyDecorator {
  return Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
}
