import { ApiProperty } from '@nestjs/swagger';
import { detectCity } from '../../../common/utils/city';
import { Merchant, MerchantStatus } from '../entities/merchant.entity';

/**
 * 商家响应 DTO：隔离实体与对外契约。
 */
export class MerchantResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  contactName!: string;

  @ApiProperty()
  phone!: string;

  @ApiProperty()
  address!: string;

  @ApiProperty({ nullable: true })
  latitude!: number | null;

  @ApiProperty({ nullable: true })
  longitude!: number | null;

  @ApiProperty({ nullable: true })
  city!: string | null;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ nullable: true })
  category!: string | null;

  @ApiProperty({ example: 4.8 })
  score!: number;

  @ApiProperty({ type: [String], example: ['快餐', '小吃'] })
  tags!: string[];

  @ApiProperty({ nullable: true, example: '🍜' })
  emoji!: string | null;

  @ApiProperty({ example: 30 })
  deliveryMinutes!: number;

  @ApiProperty()
  status!: MerchantStatus;

  @ApiProperty()
  isOpen!: boolean;

  @ApiProperty({ nullable: true })
  rejectReason!: string | null;

  @ApiProperty({ nullable: true })
  reviewedAt!: Date | null;

  @ApiProperty()
  createTime!: Date;

  @ApiProperty()
  updateTime!: Date;

  static from(entity: Merchant): MerchantResponseDto {
    const dto = new MerchantResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.contactName = entity.contactName;
    dto.phone = entity.phone;
    dto.address = entity.address;
    dto.latitude = entity.latitude;
    dto.longitude = entity.longitude;
    dto.city = detectCity(entity.address);
    dto.description = entity.description;
    dto.category = entity.category;
    dto.score = entity.score;
    dto.tags = entity.tags ? entity.tags.split(',').map((tag) => tag.trim()).filter(Boolean) : [];
    dto.emoji = entity.emoji;
    dto.deliveryMinutes = entity.deliveryMinutes;
    dto.status = entity.status;
    dto.isOpen = entity.isOpen;
    dto.rejectReason = entity.rejectReason;
    dto.reviewedAt = entity.reviewedAt;
    dto.createTime = entity.createTime;
    dto.updateTime = entity.updateTime;
    return dto;
  }
}
