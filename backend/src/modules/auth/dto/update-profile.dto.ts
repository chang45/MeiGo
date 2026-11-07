import { IsOptional, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

/** 当前用户资料：昵称与联系电话。 */
export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(20, { message: '昵称不能超过 20 个字符' })
  nickname?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== undefined && value !== null && value !== '')
  @Matches(/^1\d{10}$/, { message: '请输入正确的手机号' })
  phone?: string;
}
