import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeCreated, ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard, JwtPayload } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { OrderService } from './order.service';

/**
 * 消费者订单接入层。
 */
@ApiTags('消费者订单')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('consumer')
@Controller('orders')
export class ConsumerOrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: '提交外卖订单' })
  @ApiEnvelopeCreated(OrderResponseDto)
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateOrderDto): Promise<OrderResponseDto> {
    return this.orderService.createConsumerOrder(user.sub, dto);
  }

  @Get()
  @ApiOperation({ summary: '我的订单' })
  @ApiEnvelopeOk(OrderResponseDto, { isArray: true })
  mine(@CurrentUser() user: JwtPayload): Promise<OrderResponseDto[]> {
    return this.orderService.findConsumerOrders(user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: '订单详情' })
  @ApiEnvelopeOk(OrderResponseDto)
  detail(@CurrentUser() user: JwtPayload, @Param('id', ParseIntPipe) id: number): Promise<OrderResponseDto> {
    return this.orderService.findConsumerOrder(user.sub, id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: '取消待接单订单' })
  @ApiEnvelopeCreated(OrderResponseDto)
  cancel(@CurrentUser() user: JwtPayload, @Param('id', ParseIntPipe) id: number): Promise<OrderResponseDto> {
    return this.orderService.cancelConsumerOrder(user.sub, id);
  }
}
