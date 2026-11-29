import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

interface SellingProductSummary {
  minPrice: number | null;
  productCount: number;
  recommendedItems: { id: number; name: string; price: number }[];
}

/**
 * 商品应用服务：按店铺隔离的增删改查。
 */
@Injectable()
export class ProductService {
  private readonly logger = new Logger(ProductService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findAll(merchantId: number): Promise<ProductResponseDto[]> {
    const products = await this.productRepository.find({
      where: { merchantId },
      order: { createTime: 'DESC' },
    });
    return products.map(ProductResponseDto.from);
  }

  /** 查询门店在售商品，供消费者端展示。 */
  async findSellingProducts(merchantId: number): Promise<ProductResponseDto[]> {
    const products = await this.productRepository.find({
      where: { merchantId, enabled: true },
      order: { category: 'ASC', price: 'ASC' },
    });
    return products.map(ProductResponseDto.from);
  }

  /** 聚合各门店的在售商品数量和最低价。 */
  async summarizeSellingProducts(
    merchantIds: number[],
  ): Promise<Record<number, SellingProductSummary>> {
    if (merchantIds.length === 0) {
      return {};
    }
    const products = (await this.productRepository.query(
      `SELECT "id", "merchant_id", "name", "price"::float AS "price"
       FROM "product"
       WHERE "merchant_id" = ANY($1::int[]) AND "enabled" = true
       ORDER BY "merchant_id", "category" ASC NULLS LAST, "price" ASC, "id" ASC`,
      [merchantIds],
    )) as { id: number; merchant_id: number; name: string; price: number }[];

    const grouped = new Map<number, SellingProductSummary>();
    for (const product of products) {
      const summary = grouped.get(product.merchant_id) ?? {
        minPrice: null,
        productCount: 0,
        recommendedItems: [],
      };
      summary.productCount += 1;
      summary.minPrice = summary.minPrice == null ? product.price : Math.min(summary.minPrice, product.price);
      if (summary.recommendedItems.length < 3) {
        summary.recommendedItems.push({ id: product.id, name: product.name, price: product.price });
      }
      grouped.set(product.merchant_id, summary);
    }
    return Object.fromEntries(grouped);
  }

  async create(merchantId: number, dto: CreateProductDto): Promise<ProductResponseDto> {
    const entity = this.productRepository.create({
      ...dto,
      merchantId,
      category: dto.category?.trim() || null,
      description: dto.description?.trim() || null,
    });
    const saved = await this.productRepository.save(entity);
    this.logger.log(`商家 ${merchantId} 新增商品：${saved.name}`);
    return ProductResponseDto.from(saved);
  }

  async update(merchantId: number, id: number, dto: UpdateProductDto): Promise<ProductResponseDto> {
    const entity = await this.productRepository.findOne({ where: { id, merchantId } });
    if (!entity) {
      throw new NotFoundException('商品不存在');
    }
    if (dto.name !== undefined) entity.name = dto.name;
    if (dto.price !== undefined) entity.price = dto.price;
    if (dto.category !== undefined) entity.category = dto.category.trim() || null;
    if (dto.description !== undefined) entity.description = dto.description.trim() || null;
    if (dto.stock !== undefined) entity.stock = dto.stock;
    if (dto.enabled !== undefined) entity.enabled = dto.enabled;
    const saved = await this.productRepository.save(entity);
    return ProductResponseDto.from(saved);
  }

  async remove(merchantId: number, id: number): Promise<void> {
    const entity = await this.productRepository.findOne({ where: { id, merchantId } });
    if (!entity) {
      throw new NotFoundException('商品不存在');
    }
    await this.productRepository.remove(entity);
  }
}
