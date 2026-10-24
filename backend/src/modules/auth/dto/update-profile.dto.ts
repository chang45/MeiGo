import { Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/** 消费者资料与收货位置。 */
export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(20, { message: '昵称不能超过 20 个字符' })
  nickname?: string;

  @IsOptional()
  @Matches(/^1\d{10}$/, { message: '请输入正确的手机号' })
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: '收货地址不能超过 200 个字符' })
  address?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
}
