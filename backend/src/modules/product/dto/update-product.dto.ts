import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Trim } from '../../../common/decorators/trim.decorator';

/**
 * 更新商品请求 DTO，所有字段均可选。
 */
export class UpdateProductDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '商品名称不能为空' })
  @MaxLength(100, { message: '商品名称不能超过 100 个字符' })
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: '价格必须是数字，最多两位小数' })
  @Min(0, { message: '价格不能小于 0' })
  price?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50, { message: '分类不能超过 50 个字符' })
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(500, { message: '简介不能超过 500 个字符' })
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt({ message: '库存必须是整数' })
  @Min(0, { message: '库存不能小于 0' })
  stock?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean({ message: 'enabled 必须是布尔值' })
  enabled?: boolean;
}
