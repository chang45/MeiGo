import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

/** 消费者附近门店查询条件。 */
export class NearbyStoresQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: '纬度必须是数字' })
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: '经度必须是数字' })
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsOptional()
  @IsString()
  @IsIn(['外卖', '到店美食', '超市便利', '果蔬生鲜', '买药'], {
    message: '分类不支持',
  })
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  keyword?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}
