import { ApiProperty } from '@nestjs/swagger';

/** 门店卡片上的招牌商品。 */
export class StoreRecommendedItemDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  price!: number;
}

/** 门店卡片信息。 */
export class StoreSummaryDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ nullable: true })
  category!: string | null;

  @ApiProperty()
  score!: number;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty({ nullable: true })
  emoji!: string | null;

  @ApiProperty()
  address!: string;

  @ApiProperty({ nullable: true })
  campus!: string | null;

  @ApiProperty()
  isOpen!: boolean;

  @ApiProperty()
  deliveryMinutes!: number;

  @ApiProperty({ nullable: true, description: '与查询位置的直线距离（公里）' })
  distanceKm!: number | null;

  @ApiProperty({ nullable: true })
  minPrice!: number | null;

  @ApiProperty()
  productCount!: number;

  @ApiProperty({ example: 20, description: '起送价（元）' })
  minOrderAmount!: number;

  @ApiProperty({ example: 3, description: '配送费（元）' })
  deliveryFee!: number;

  @ApiProperty({ nullable: true, description: '估算配送路线距离（公里）' })
  routeDistanceKm!: number | null;

  @ApiProperty({ type: [StoreRecommendedItemDto], description: '适合在门店卡片展示的招牌商品' })
  recommendedItems!: StoreRecommendedItemDto[];
}

/** 附近门店列表。 */
export class NearbyStoresDto {
  @ApiProperty({ type: [StoreSummaryDto] })
  items!: StoreSummaryDto[];

  @ApiProperty()
  radiusKm!: number;
}
