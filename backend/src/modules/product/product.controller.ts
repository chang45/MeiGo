import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeCreated, ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard, JwtPayload } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MerchantService } from '../merchant/merchant.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductService } from './product.service';

/**
 * 商品管理接入层：只服务审核通过的店铺。
 */
@ApiTags('商家商品')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('merchant')
@Controller('merchants/products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly merchantService: MerchantService,
  ) {}

  private async storeId(ownerId: number): Promise<number> {
    const store = await this.merchantService.requireApprovedStore(ownerId);
    return store.id;
  }

  @Get()
  @ApiOperation({ summary: '商品列表' })
  @ApiEnvelopeOk(ProductResponseDto, { isArray: true })
  async findAll(@CurrentUser() user: JwtPayload): Promise<ProductResponseDto[]> {
    return this.productService.findAll(await this.storeId(user.sub));
  }

  @Post()
  @ApiOperation({ summary: '新增商品' })
  @ApiEnvelopeCreated(ProductResponseDto)
  async create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productService.create(await this.storeId(user.sub), dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新商品' })
  @ApiEnvelopeOk(ProductResponseDto)
  async update(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productService.update(await this.storeId(user.sub), id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除商品' })
  @ApiEnvelopeOk(null, { description: '删除成功' })
  async remove(@CurrentUser() user: JwtPayload, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.productService.remove(await this.storeId(user.sub), id);
  }
}
