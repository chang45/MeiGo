import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../entities/product.entity';

/**
 * 商品响应 DTO。
 */
export class ProductResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  merchantId!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  price!: number;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ nullable: true })
  category!: string | null;

  @ApiProperty()
  stock!: number;

  @ApiProperty()
  enabled!: boolean;

  @ApiProperty()
  createTime!: Date;

  @ApiProperty()
  updateTime!: Date;

  static from(entity: Product): ProductResponseDto {
    const dto = new ProductResponseDto();
    dto.id = entity.id;
    dto.merchantId = entity.merchantId;
    dto.name = entity.name;
    dto.price = entity.price;
    dto.description = entity.description;
    dto.category = entity.category;
    dto.stock = entity.stock;
    dto.enabled = entity.enabled;
    dto.createTime = entity.createTime;
    dto.updateTime = entity.updateTime;
    return dto;
  }
}
