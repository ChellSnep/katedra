import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './category.entity';
// TODO (Lab 6): CategoriesController, CategoriesService, DTO

@Module({
  imports: [TypeOrmModule.forFeature([Category])],
})
export class CategoriesModule {}
