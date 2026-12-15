import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isPgError, PG_UNIQUE_VIOLATION, uniqueViolationMessage } from '../common/db-errors';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { paginated } from '../common/paginated';
import { CreateGameSystemDto } from './dto/create-game-system.dto';
import { UpdateGameSystemDto } from './dto/update-game-system.dto';
import { GameSystem } from './game-system.entity';

@Injectable()
export class GameSystemsService {
  constructor(@InjectRepository(GameSystem) private readonly repo: Repository<GameSystem>) {}

  async findAll({ page, limit }: PaginationQueryDto) {
    const [data, total] = await this.repo.findAndCount({
      order: { name: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return paginated(data, total, page, limit);
  }

  async findOne(id: string) {
    const system = await this.repo.findOne({ where: { id } });
    if (!system) throw new NotFoundException(`Game system ${id} not found`);
    return system;
  }

  async create(dto: CreateGameSystemDto) {
    try {
      return await this.repo.save(
        this.repo.create({ name: dto.name, publisher: dto.publisher ?? null }),
      );
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  async update(id: string, dto: UpdateGameSystemDto) {
    const system = await this.findOne(id);
    system.name = dto.name;
    system.publisher = dto.publisher ?? null;
    try {
      return await this.repo.save(system);
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  /** Produkty tego systemu zostają w katalogu, a ich gameSystemId ustawia się na NULL (ON DELETE SET NULL). */
  async remove(id: string) {
    const system = await this.findOne(id);
    await this.repo.remove(system);
  }

  private rethrowUnique(error: unknown): never {
    if (isPgError(error, PG_UNIQUE_VIOLATION)) {
      throw new ConflictException(uniqueViolationMessage(error, 'Game system with this name already exists'));
    }
    throw error;
  }
}
