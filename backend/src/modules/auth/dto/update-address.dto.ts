import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Trim } from '../../../common/decorators/trim.decorator';

/** 消费者收货位置。 */
export class UpdateAddressDto {
  @IsOptional()
  @Trim()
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
