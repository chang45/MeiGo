import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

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

  async create(merchantId: number, dto: CreateProductDto): Promise<ProductResponseDto> {
    const entity = this.productRepository.create({ ...dto, merchantId });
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
    if (dto.category !== undefined) entity.category = dto.category ?? null;
    if (dto.description !== undefined) entity.description = dto.description ?? null;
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
