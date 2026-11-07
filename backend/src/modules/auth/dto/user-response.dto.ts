import { ApiProperty } from '@nestjs/swagger';
import { User, UserRole, UserStatus } from '../entities/user.entity';

/**
 * 用户信息响应，不包含密码等敏感字段。
 */
export class UserResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'consumer' })
  username!: string;

  @ApiProperty({ example: '美食探索家' })
  nickname!: string;

  @ApiProperty({ enum: ['consumer', 'merchant', 'rider', 'admin'], example: 'consumer' })
  role!: UserRole;

  @ApiProperty({ enum: ['pending', 'approved', 'rejected'], example: 'approved' })
  status!: UserStatus;

  @ApiProperty({ nullable: true })
  rejectReason!: string | null;

  @ApiProperty({ nullable: true })
  phone!: string | null;

  @ApiProperty({ nullable: true })
  address!: string | null;

  @ApiProperty({ nullable: true })
  latitude!: number | null;

  @ApiProperty({ nullable: true })
  longitude!: number | null;

  @ApiProperty()
  createTime!: Date;

  @ApiProperty()
  updateTime!: Date;

  static from(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.username = user.username;
    dto.nickname = user.nickname ?? user.username;
    dto.role = user.role;
    dto.status = user.status;
    dto.rejectReason = user.rejectReason;
    dto.phone = user.phone;
    dto.address = user.address;
    dto.latitude = user.latitude;
    dto.longitude = user.longitude;
    dto.createTime = user.createTime;
    dto.updateTime = user.updateTime;
    return dto;
  }
}
