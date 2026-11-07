import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeCreated, ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard, JwtPayload } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';

/**
 * 认证接入层：注册、登录、当前用户。
 */
@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: '注册账号（consumer / merchant / rider）' })
  @ApiEnvelopeCreated(AuthResponseDto)
  register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: '登录' })
  @ApiEnvelopeCreated(AuthResponseDto)
  login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前登录用户' })
  @ApiEnvelopeOk(UserResponseDto)
  me(@CurrentUser() payload: JwtPayload): Promise<UserResponseDto> {
    return this.authService.me(payload.sub);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新当前用户资料（昵称、联系电话）' })
  @ApiEnvelopeOk(UserResponseDto)
  updateProfile(
    @CurrentUser() payload: JwtPayload,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    return this.authService.updateProfile(payload.sub, dto);
  }

  @Patch('me/address')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('consumer')
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新消费者收货位置' })
  @ApiEnvelopeOk(UserResponseDto)
  updateAddress(
    @CurrentUser() payload: JwtPayload,
    @Body() dto: UpdateAddressDto,
  ): Promise<UserResponseDto> {
    return this.authService.updateAddress(payload.sub, dto);
  }
}
