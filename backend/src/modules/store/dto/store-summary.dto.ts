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
  city!: string | null;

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

  @ApiProperty({ type: [StoreRecommendedItemDto], description: '适合在门店卡片展示的招牌商品' })
  recommendedItems!: StoreRecommendedItemDto[];
}

/** 附近门店列表。 */
export class NearbyStoresDto {
  @ApiProperty({ type: [StoreSummaryDto] })
  items!: StoreSummaryDto[];

  @ApiProperty({ description: '附近范围内无门店时，是否展示最近城市的热门门店' })
  isFallback!: boolean;

  @ApiProperty({ nullable: true })
  fallbackCity!: string | null;

  @ApiProperty()
  radiusKm!: number;
}
