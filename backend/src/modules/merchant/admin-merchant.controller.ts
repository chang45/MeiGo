import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeCreated, ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MerchantResponseDto } from './dto/merchant-response.dto';
import { ReviewMerchantDto } from './dto/review-merchant.dto';
import { MerchantService } from './merchant.service';

/**
 * 商家审核接入层（平台管理员）。
 */
@ApiTags('商家审核')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin/merchants')
export class AdminMerchantController {
  constructor(private readonly merchantService: MerchantService) {}

  @Get()
  @ApiOperation({ summary: '按状态查询商家列表' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'approved', 'rejected'] })
  @ApiEnvelopeOk(MerchantResponseDto, { isArray: true })
  findAll(@Query('status') status?: string) {
    return this.merchantService.findAll(status);
  }

  @Post(':id/review')
  @ApiOperation({ summary: '审核商家（通过/驳回）' })
  @ApiEnvelopeCreated(MerchantResponseDto)
  review(@Param('id', ParseIntPipe) id: number, @Body() dto: ReviewMerchantDto) {
    return this.merchantService.review(id, dto);
  }
}
