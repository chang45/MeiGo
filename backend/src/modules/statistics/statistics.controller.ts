import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { StatisticsOverviewDto } from './dto/statistics-overview.dto';
import { StatisticsService } from './statistics.service';

/**
 * 平台统计接入层。
 */
@ApiTags('平台统计')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin/statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  @ApiOperation({ summary: '平台统计概览' })
  @ApiEnvelopeOk(StatisticsOverviewDto)
  getOverview() {
    return this.statisticsService.getOverview();
  }
}
