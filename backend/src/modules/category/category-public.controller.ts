import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelopeOk } from '../../common/decorators/api-envelope-response.decorator';
import { CategoryService } from './category.service';
import { CategoryResponseDto } from './dto/category-response.dto';

/**
 * 消费者端分类接入层：只暴露启用中的分类。
 */
@ApiTags('消费者门店')
@Controller('categories')
export class CategoryPublicController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @ApiOperation({ summary: '查询启用中的门店分类' })
  @ApiEnvelopeOk(CategoryResponseDto, { isArray: true })
  findAll(): Promise<CategoryResponseDto[]> {
    return this.categoryService.findEnabled();
  }
}
