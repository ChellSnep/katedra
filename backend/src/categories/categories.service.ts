import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isPgError, PG_FOREIGN_KEY_VIOLATION, PG_UNIQUE_VIOLATION, uniqueViolationMessage } from '../common/db-errors';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { paginated } from '../common/paginated';
import { slugify } from '../common/slugify';
import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private readonly repo: Repository<Category>) {}

  async findAll({ page, limit }: PaginationQueryDto) {
    const [data, total] = await this.repo.findAndCount({
      order: { name: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return paginated(data, total, page, limit);
  }

  async findOne(id: string) {
    const category = await this.repo.findOne({ where: { id } });
    if (!category) throw new NotFoundException(`Category ${id} not found`);
    return category;
  }

  async create(dto: CreateCategoryDto) {
    try {
      return await this.repo.save(
        this.repo.create({ name: dto.name, slug: dto.slug ?? slugify(dto.name) }),
      );
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);
    category.name = dto.name;
    category.slug = dto.slug ?? slugify(dto.name);
    try {
      return await this.repo.save(category);
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  async remove(id: string) {
    const category = await this.findOne(id);
    try {
      await this.repo.remove(category);
    } catch (error) {
      if (isPgError(error, PG_FOREIGN_KEY_VIOLATION)) {
        throw new ConflictException('Category has products and cannot be deleted');
      }
      throw error;
    }
  }

  private rethrowUnique(error: unknown): never {
    if (isPgError(error, PG_UNIQUE_VIOLATION)) {
      throw new ConflictException(uniqueViolationMessage(error, 'Category with this name or slug already exists'));
    }
    throw error;
  }
}
