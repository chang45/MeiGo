import { Injectable, NotFoundException } from '@nestjs/common';
import { distanceInKm, roundDistance } from '../../common/utils/geo';
import { MerchantService } from '../merchant/merchant.service';
import type { MerchantResponseDto } from '../merchant/dto/merchant-response.dto';
import { ProductService } from '../product/product.service';
import { NearbyStoresDto, StoreSummaryDto } from './dto/store-summary.dto';
import { NearbyStoresQueryDto } from './dto/nearby-stores-query.dto';
import { StoreDetailDto, StoreProductDto } from './dto/store-detail.dto';

const NEARBY_RADIUS_KM = 10;
const DEFAULT_LIMIT = 18;

/**
 * 消费者门店浏览服务：按当前位置推荐门店并返回在售商品。
 */
@Injectable()
export class StoreService {
  constructor(
    private readonly merchantService: MerchantService,
    private readonly productService: ProductService,
  ) {}

  /** 查询附近门店；范围外时回退到最近城市的热门门店。 */
  async findNearby(query: NearbyStoresQueryDto): Promise<NearbyStoresDto> {
    const approved = await this.merchantService.findAll('approved');
    let stores = approved.filter(
      (store) => store.isOpen && store.latitude != null && store.longitude != null,
    );

    if (query.category) {
      stores = stores.filter((store) => store.category === query.category);
    }
    if (query.keyword?.trim()) {
      const keyword = query.keyword.trim().toLowerCase();
      stores = stores.filter((store) =>
        [store.name, store.description ?? '', store.address, store.tags.join(',')]
          .join(' ')
          .toLowerCase()
          .includes(keyword),
      );
    }

    const summaries = await this.toSummaries(stores, query.latitude, query.longitude);
    const limit = query.limit ?? DEFAULT_LIMIT;

    if (query.latitude == null || query.longitude == null) {
      return {
        items: summaries.sort((a, b) => b.score - a.score).slice(0, limit),
        isFallback: false,
        fallbackCity: null,
        radiusKm: NEARBY_RADIUS_KM,
      };
    }

    const sorted = summaries.sort(
      (a, b) => (a.distanceKm ?? Number.POSITIVE_INFINITY) - (b.distanceKm ?? Number.POSITIVE_INFINITY),
    );
    const nearby = sorted.filter((store) => (store.distanceKm ?? Number.POSITIVE_INFINITY) <= NEARBY_RADIUS_KM);
    if (nearby.length > 0) {
      return { items: nearby.slice(0, limit), isFallback: false, fallbackCity: null, radiusKm: NEARBY_RADIUS_KM };
    }

    const fallbackCity = sorted[0]?.city ?? null;
    const fallback = fallbackCity
      ? sorted.filter((store) => store.city === fallbackCity)
      : sorted;
    return {
      items: fallback.slice(0, limit),
      isFallback: fallback.length > 0,
      fallbackCity,
      radiusKm: NEARBY_RADIUS_KM,
    };
  }

  /** 查询门店详情与在售商品。 */
  async findDetail(id: number, latitude?: number, longitude?: number): Promise<StoreDetailDto> {
    const merchant = await this.merchantService.findApprovedById(id);
    const [summary] = await this.toSummaries([merchant], latitude, longitude);
    const products = await this.productService.findSellingProducts(id);
    if (!summary) {
      throw new NotFoundException('门店不存在');
    }
    return {
      store: summary,
      products: products.map(
        (product): StoreProductDto => ({
          id: product.id,
          name: product.name,
          price: product.price,
          description: product.description,
          category: product.category,
          stock: product.stock,
        }),
      ),
    };
  }

  private async toSummaries(
    stores: MerchantResponseDto[],
    latitude?: number,
    longitude?: number,
  ): Promise<StoreSummaryDto[]> {
    const summaries = await this.productService.summarizeSellingProducts(stores.map((store) => store.id));
    return stores.map((store) => {
      const productSummary = summaries[store.id];
      return {
        id: store.id,
        name: store.name,
        description: store.description,
        category: store.category,
        score: store.score,
        tags: store.tags,
        emoji: store.emoji,
        address: store.address,
        city: store.city,
        isOpen: store.isOpen,
        deliveryMinutes: store.deliveryMinutes,
        distanceKm: roundDistance(
          distanceInKm(latitude, longitude, store.latitude, store.longitude),
        ),
        minPrice: productSummary?.minPrice ?? null,
        productCount: productSummary?.productCount ?? 0,
        recommendedItems: productSummary?.recommendedItems ?? [],
      };
    });
  }
}
