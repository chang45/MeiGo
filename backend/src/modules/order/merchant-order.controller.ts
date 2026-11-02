import { Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeCreated, ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard, JwtPayload } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MerchantService } from '../merchant/merchant.service';
import { OrderResponseDto } from './dto/order-response.dto';
import { OrderService } from './order.service';

/**
 * 商家订单接入层：查看本店订单、接单与出餐。
 */
@ApiTags('商家订单')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('merchant')
@Controller('merchants/orders')
export class MerchantOrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly merchantService: MerchantService,
  ) {}

  private async storeId(ownerId: number): Promise<number> {
    const store = await this.merchantService.requireApprovedStore(ownerId);
    return store.id;
  }

  @Get()
  @ApiOperation({ summary: '本店订单列表' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'accepted', 'ready', 'delivering', 'completed', 'cancelled'] })
  @ApiEnvelopeOk(OrderResponseDto, { isArray: true })
  async findAll(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
  ): Promise<OrderResponseDto[]> {
    return this.orderService.findStoreOrders(await this.storeId(user.sub), status);
  }

  @Post(':id/accept')
  @ApiOperation({ summary: '确认接单（pending → accepted）' })
  @ApiEnvelopeCreated(OrderResponseDto)
  async accept(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<OrderResponseDto> {
    return this.orderService.confirmOrder(await this.storeId(user.sub), id);
  }

  @Post(':id/ready')
  @ApiOperation({ summary: '出餐完成（accepted → ready）' })
  @ApiEnvelopeCreated(OrderResponseDto)
  async ready(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<OrderResponseDto> {
    return this.orderService.markReady(await this.storeId(user.sub), id);
  }
}
