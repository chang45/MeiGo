import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeCreated, ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { AuthService } from './auth.service';
import { Roles } from './decorators/roles.decorator';
import { ReviewRiderDto } from './dto/review-rider.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';

/**
 * 骑手审核接入层（平台管理员）。
 */
@ApiTags('骑手审核')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin/riders')
export class AdminRiderController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  @ApiOperation({ summary: '按状态查询骑手列表' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'approved', 'rejected'] })
  @ApiEnvelopeOk(UserResponseDto, { isArray: true })
  findAll(@Query('status') status?: string) {
    return this.authService.listRiders(status);
  }

  @Post(':id/review')
  @ApiOperation({ summary: '审核骑手（通过/驳回）' })
  @ApiEnvelopeCreated(UserResponseDto)
  review(@Param('id', ParseIntPipe) id: number, @Body() dto: ReviewRiderDto) {
    return this.authService.reviewRider(id, dto);
  }
}
