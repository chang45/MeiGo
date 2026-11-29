import { IsOptional, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';
import { Trim } from '../../../common/decorators/trim.decorator';

/** 当前用户资料：昵称与联系电话。 */
export class UpdateProfileDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(20, { message: '昵称不能超过 20 个字符' })
  nickname?: string;

  @IsOptional()
  @Trim()
  @ValidateIf((_, value) => value !== undefined && value !== null && value !== '')
  @Matches(/^1\d{10}$/, { message: '请输入正确的手机号' })
  phone?: string;
}
