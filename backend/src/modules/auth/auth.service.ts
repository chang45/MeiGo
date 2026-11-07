import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ReviewRiderDto } from './dto/review-rider.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User, UserStatus } from './entities/user.entity';

const ALLOWED_USER_STATUS: UserStatus[] = ['pending', 'approved', 'rejected'];

/**
 * 认证应用服务：注册、登录与当前用户查询。
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  /** 注册账号；骑手需要管理员审核，审核通过前不发放 token。 */
  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existing = await this.userRepository.findOne({ where: { username: dto.username } });
    if (existing) {
      throw new ConflictException('用户名已存在');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      username: dto.username,
      passwordHash,
      nickname: dto.nickname?.trim() || dto.username,
      role: dto.role,
      status: dto.role === 'rider' ? 'pending' : 'approved',
    });
    const saved = await this.userRepository.save(user);
    this.logger.log(`新用户注册：${saved.username}（${saved.role}，${saved.status}）`);
    if (saved.status !== 'approved') {
      return { user: UserResponseDto.from(saved), token: null };
    }
    return this.buildAuthResponse(saved);
  }

  /** 登录：校验用户名与密码，返回用户信息 + JWT。 */
  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findOne({ where: { username: dto.username } });
    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }
    const matched = await bcrypt.compare(dto.password, user.passwordHash);
    if (!matched) {
      throw new UnauthorizedException('用户名或密码错误');
    }
    if (user.status === 'pending') {
      throw new ForbiddenException('骑手账号正在审核中，请等待管理员审核');
    }
    if (user.status === 'rejected') {
      throw new ForbiddenException(
        user.rejectReason ? `骑手账号审核未通过：${user.rejectReason}` : '骑手账号审核未通过',
      );
    }
    return this.buildAuthResponse(user);
  }

  /** 根据 token 中的用户 id 查询当前用户。 */
  async me(userId: number): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('用户不存在或登录已失效');
    }
    return UserResponseDto.from(user);
  }

  /** 更新当前用户昵称和联系电话。 */
  async updateProfile(userId: number, dto: UpdateProfileDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('用户不存在或登录已失效');
    }
    if (dto.nickname !== undefined) {
      user.nickname = dto.nickname.trim() || user.username;
    }
    if (dto.phone !== undefined) user.phone = dto.phone.trim() || null;
    const saved = await this.userRepository.save(user);
    return UserResponseDto.from(saved);
  }

  /** 更新消费者收货位置。 */
  async updateAddress(userId: number, dto: UpdateAddressDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('用户不存在或登录已失效');
    }
    if (dto.address !== undefined) user.address = dto.address.trim() || null;
    if (dto.latitude !== undefined) user.latitude = dto.latitude;
    if (dto.longitude !== undefined) user.longitude = dto.longitude;
    const saved = await this.userRepository.save(user);
    return UserResponseDto.from(saved);
  }

  /** 按状态查询骑手账号列表（平台管理员审核用）。 */
  async listRiders(status?: string): Promise<UserResponseDto[]> {
    const normalized = status as UserStatus | undefined;
    if (normalized && !ALLOWED_USER_STATUS.includes(normalized)) {
      throw new BadRequestException('status 只能是 pending、approved 或 rejected');
    }
    const users = await this.userRepository.find({
      where: normalized ? { role: 'rider', status: normalized } : { role: 'rider' },
      order: { createTime: 'DESC' },
    });
    return users.map(UserResponseDto.from);
  }

  /** 审核骑手账号：通过或驳回。 */
  async reviewRider(id: number, dto: ReviewRiderDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id, role: 'rider' } });
    if (!user) {
      throw new NotFoundException('骑手账号不存在');
    }
    user.status = dto.approve ? 'approved' : 'rejected';
    user.reviewedAt = new Date();
    user.rejectReason = dto.approve ? null : dto.reason?.trim() || null;
    const saved = await this.userRepository.save(user);
    this.logger.log(`审核骑手 ${saved.username} -> ${saved.status}`);
    return UserResponseDto.from(saved);
  }

  private buildAuthResponse(user: User): AuthResponseDto {
    const token = this.jwtService.sign({
      sub: user.id,
      username: user.username,
      role: user.role,
    });
    return { user: UserResponseDto.from(user), token };
  }
}
