import { Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeCreated, ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard, JwtPayload } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { OrderResponseDto } from './dto/order-response.dto';
import { OrderService } from './order.service';

/**
 * 骑手订单接入层：可接单、配送中、配送记录与状态流转。
 */
@ApiTags('骑手订单')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('rider')
@Controller('rider/orders')
export class RiderOrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get('available')
  @ApiOperation({ summary: '可接订单列表（待取货）' })
  @ApiEnvelopeOk(OrderResponseDto, { isArray: true })
  available(@CurrentUser() user: JwtPayload): Promise<OrderResponseDto[]> {
    return this.orderService.findAvailable(user.sub);
  }

  @Get('mine')
  @ApiOperation({ summary: '我配送中的订单' })
  @ApiEnvelopeOk(OrderResponseDto, { isArray: true })
  mine(@CurrentUser() user: JwtPayload): Promise<OrderResponseDto[]> {
    return this.orderService.findMine(user.sub);
  }

  @Get('history')
  @ApiOperation({ summary: '我的配送记录' })
  @ApiEnvelopeOk(OrderResponseDto, { isArray: true })
  history(@CurrentUser() user: JwtPayload): Promise<OrderResponseDto[]> {
    return this.orderService.findHistory(user.sub);
  }

  @Post(':id/accept')
  @ApiOperation({ summary: '取货并开始配送（ready → delivering）' })
  @ApiEnvelopeCreated(OrderResponseDto)
  accept(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<OrderResponseDto> {
    return this.orderService.accept(id, user.sub);
  }

  @Post(':id/deliver')
  @ApiOperation({ summary: '确认送达（delivering → completed）' })
  @ApiEnvelopeCreated(OrderResponseDto)
  deliver(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<OrderResponseDto> {
    return this.orderService.deliver(id, user.sub);
  }
}
