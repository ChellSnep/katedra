import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, Query,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '../common/decorators/api-errors.decorator';
import { ApiPaginatedResponse } from '../common/decorators/api-paginated-response.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { CreateGameSystemDto } from './dto/create-game-system.dto';
import { UpdateGameSystemDto } from './dto/update-game-system.dto';
import { GameSystem } from './game-system.entity';
import { GameSystemsService } from './game-systems.service';

@ApiTags('game-systems')
@Controller('game-systems')
export class GameSystemsController {
  constructor(private readonly service: GameSystemsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista systemów gier (paginacja, sortowanie po nazwie)' })
  @ApiPaginatedResponse(GameSystem)
  @ApiErrors(400)
  findAll(@Query() query: PaginationQueryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Szczegóły systemu gry' })
  @ApiOkResponse({ type: GameSystem })
  @ApiErrors(400, 404)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Utworzenie systemu gry' })
  @ApiCreatedResponse({ type: GameSystem })
  @ApiErrors(400, 401, 409)
  create(@Body() dto: CreateGameSystemDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Pełna aktualizacja systemu gry' })
  @ApiOkResponse({ type: GameSystem })
  @ApiErrors(400, 401, 404, 409)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateGameSystemDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Usunięcie systemu gry (produkty zostają, ich system ustawia się na null)' })
  @ApiNoContentResponse({ description: 'System usunięty' })
  @ApiErrors(400, 401, 404)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
