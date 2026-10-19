import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { StatisticsOverviewDto } from './dto/statistics-overview.dto';
import { StatisticsService } from './statistics.service';

/**
 * 平台统计接入层。
 */
@ApiTags('平台统计')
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
