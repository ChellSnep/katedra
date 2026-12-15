import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Put, Query,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '../common/decorators/api-errors.decorator';
import { ApiPaginatedResponse } from '../common/decorators/api-paginated-response.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { Product } from './product.entity';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista produktów (paginacja, wyszukiwanie, filtry, sortowanie)',
    description: 'Widok New = sortBy=createdAt&order=DESC, widok Bestsellers = isBestseller=true.',
  })
  @ApiPaginatedResponse(Product)
  @ApiErrors(400)
  findAll(@Query() query: QueryProductsDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Szczegóły produktu (z kategorią i systemem gry)' })
  @ApiOkResponse({ type: Product })
  @ApiErrors(400, 404)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Utworzenie produktu' })
  @ApiCreatedResponse({ type: Product })
  @ApiErrors(400, 401, 404, 409)
  create(@Body() dto: CreateProductDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Pełna aktualizacja produktu' })
  @ApiOkResponse({ type: Product })
  @ApiErrors(400, 401, 404, 409)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProductDto) {
    return this.service.update(id, dto);
  }

  @Patch(':id/stock')
  @ApiOperation({
    summary: 'Zmiana stanu magazynowego',
    description: 'Podaj dokładnie jedno pole: stock (ustaw wartość) albo delta (zmień o liczbę, może być ujemna).',
  })
  @ApiOkResponse({ type: Product })
  @ApiErrors(400, 401, 404)
  updateStock(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStockDto) {
    return this.service.updateStock(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Usunięcie produktu' })
  @ApiNoContentResponse({ description: 'Produkt usunięty' })
  @ApiErrors(400, 401, 404)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
