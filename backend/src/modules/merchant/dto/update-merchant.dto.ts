import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../../common/decorators/trim.decorator';

/**
 * 更新店铺信息的请求 DTO，所有字段均可选。
 */
export class UpdateMerchantDto {
  @ApiPropertyOptional({ description: '店铺名称' })
  @IsOptional()
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '店铺名称不能为空' })
  @MaxLength(100, { message: '店铺名称不能超过 100 个字符' })
  name?: string;

  @ApiPropertyOptional({ description: '联系人' })
  @IsOptional()
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '联系人不能为空' })
  @MaxLength(50, { message: '联系人不能超过 50 个字符' })
  contactName?: string;

  @ApiPropertyOptional({ description: '联系电话' })
  @IsOptional()
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '联系电话不能为空' })
  @MaxLength(20, { message: '联系电话不能超过 20 个字符' })
  @Matches(/^1\d{10}$/, { message: '请输入正确的手机号' })
  phone?: string;

  @ApiPropertyOptional({ description: '店铺地址' })
  @IsOptional()
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '店铺地址不能为空' })
  @MaxLength(200, { message: '店铺地址不能超过 200 个字符' })
  address?: string;

  @ApiPropertyOptional({ description: '纬度（-90 ~ 90）', example: 31.2304 })
  @IsOptional()
  @IsNumber({}, { message: '纬度必须是数字' })
  @Min(-90, { message: '纬度不能小于 -90' })
  @Max(90, { message: '纬度不能大于 90' })
  latitude?: number;

  @ApiPropertyOptional({ description: '经度（-180 ~ 180）', example: 121.4737 })
  @IsOptional()
  @IsNumber({}, { message: '经度必须是数字' })
  @Min(-180, { message: '经度不能小于 -180' })
  @Max(180, { message: '经度不能大于 180' })
  longitude?: number;

  @ApiPropertyOptional({ description: '店铺简介' })
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(500, { message: '店铺简介不能超过 500 个字符' })
  description?: string;

  @ApiPropertyOptional({ description: '是否营业中' })
  @IsOptional()
  @IsBoolean({ message: 'isOpen 必须是布尔值' })
  isOpen?: boolean;
}
