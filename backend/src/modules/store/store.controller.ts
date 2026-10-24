import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { NearbyStoresQueryDto } from './dto/nearby-stores-query.dto';
import { StoreDetailDto } from './dto/store-detail.dto';
import { NearbyStoresDto } from './dto/store-summary.dto';
import { StoreService } from './store.service';

/**
 * 消费者门店浏览接入层。
 */
@ApiTags('消费者门店')
@Controller('stores')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get('nearby')
  @ApiOperation({ summary: '按当前位置查询附近门店' })
  @ApiEnvelopeOk(NearbyStoresDto)
  nearby(@Query() query: NearbyStoresQueryDto): Promise<NearbyStoresDto> {
    return this.storeService.findNearby(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '门店详情与在售商品' })
  @ApiEnvelopeOk(StoreDetailDto)
  detail(
    @Param('id', ParseIntPipe) id: number,
    @Query('latitude') latitude?: string,
    @Query('longitude') longitude?: string,
  ): Promise<StoreDetailDto> {
    return this.storeService.findDetail(id, Number(latitude) || undefined, Number(longitude) || undefined);
  }
}
