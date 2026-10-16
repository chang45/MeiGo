import { ApiProperty } from '@nestjs/swagger';

/**
 * 商家今日营收概览。
 */
export class RevenueOverviewDto {
  @ApiProperty({ example: 128.5 })
  todayRevenue!: number;

  @ApiProperty({ example: 6 })
  todayOrders!: number;

  @ApiProperty({ example: 3 })
  todayCompleted!: number;
}
