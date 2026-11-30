import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './product.entity';
// TODO (Lab 6): ProductsController, ProductsService, DTO (create/update/query)

@Module({
  imports: [TypeOrmModule.forFeature([Product])],
})
export class ProductsModule {}
