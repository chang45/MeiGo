import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard, JwtPayload } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MerchantService } from '../merchant/merchant.service';
import { RevenueOverviewDto } from './dto/revenue-overview.dto';
import { OrderService } from './order.service';

/**
 * 商家营收接入层。
 */
@ApiTags('商家营收')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('merchant')
@Controller('merchants/revenue')
export class MerchantRevenueController {
  constructor(
    private readonly orderService: OrderService,
    private readonly merchantService: MerchantService,
  ) {}

  @Get('overview')
  @ApiOperation({ summary: '今日营收概览' })
  @ApiEnvelopeOk(RevenueOverviewDto)
  async overview(@CurrentUser() user: JwtPayload): Promise<RevenueOverviewDto> {
    const store = await this.merchantService.requireApprovedStore(user.sub);
    return this.orderService.getRevenueOverview(store.id);
  }
}
