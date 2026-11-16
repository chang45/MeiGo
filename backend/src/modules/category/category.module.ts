import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CategoryController } from './category.controller';
import { CategoryPublicController } from './category-public.controller';
import { CategoryRepository } from './category.repository';
import { CategoryService } from './category.service';
import { Category } from './entities/category.entity';

/**
 * 分类业务模块。
 */
@Module({
  imports: [TypeOrmModule.forFeature([Category]), AuthModule],
  controllers: [CategoryController, CategoryPublicController],
  providers: [CategoryService, CategoryRepository],
  exports: [CategoryService],
})
export class CategoryModule {}
