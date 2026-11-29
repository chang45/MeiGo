import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Trim } from '../../../common/decorators/trim.decorator';

/**
 * 新增商品请求 DTO。
 */
export class CreateProductDto {
  @ApiProperty({ example: '招牌黄焖鸡' })
  @Trim()
  @IsString()
  @IsNotEmpty({ message: '商品名称不能为空' })
  @MaxLength(100, { message: '商品名称不能超过 100 个字符' })
  name!: string;

  @ApiProperty({ example: 18.8 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: '价格必须是数字，最多两位小数' })
  @Min(0, { message: '价格不能小于 0' })
  price!: number;

  @ApiPropertyOptional({ example: '主食' })
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50, { message: '分类不能超过 50 个字符' })
  category?: string;

  @ApiPropertyOptional({ example: '招牌菜，微辣' })
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(500, { message: '简介不能超过 500 个字符' })
  description?: string;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @IsInt({ message: '库存必须是整数' })
  @Min(0, { message: '库存不能小于 0' })
  stock?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean({ message: 'enabled 必须是布尔值' })
  enabled?: boolean;
}
