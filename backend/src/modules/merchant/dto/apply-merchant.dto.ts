import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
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
 * 商家入驻申请的请求 DTO。
 */
export class ApplyMerchantDto {
  @ApiProperty({ description: '店铺名称' })
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '店铺名称不能为空' })
  @MaxLength(100, { message: '店铺名称不能超过 100 个字符' })
  name!: string;

  @ApiProperty({ description: '联系人' })
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '联系人不能为空' })
  @MaxLength(50, { message: '联系人不能超过 50 个字符' })
  contactName!: string;

  @ApiProperty({ description: '联系电话' })
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '联系电话不能为空' })
  @MaxLength(20, { message: '联系电话不能超过 20 个字符' })
  @Matches(/^1\d{10}$/, { message: '请输入正确的手机号' })
  phone!: string;

  @ApiProperty({ description: '店铺地址' })
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '店铺地址不能为空' })
  @MaxLength(200, { message: '店铺地址不能超过 200 个字符' })
  address!: string;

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
}
