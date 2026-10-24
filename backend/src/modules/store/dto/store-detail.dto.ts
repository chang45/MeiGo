import { ApiProperty } from '@nestjs/swagger';
import { StoreSummaryDto } from './store-summary.dto';

/** 门店在售商品。 */
export class StoreProductDto {
  @ApiProperty()
  id!: number;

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
}

/** 门店详情与在售商品。 */
export class StoreDetailDto {
  @ApiProperty({ type: StoreSummaryDto })
  store!: StoreSummaryDto;

  @ApiProperty({ type: [StoreProductDto] })
  products!: StoreProductDto[];
}
