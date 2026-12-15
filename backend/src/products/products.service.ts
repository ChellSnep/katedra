import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../categories/category.entity';
import { isPgError, PG_UNIQUE_VIOLATION, uniqueViolationMessage } from '../common/db-errors';
import { paginated } from '../common/paginated';
import { GameSystem } from '../game-systems/game-system.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(GameSystem) private readonly gameSystems: Repository<GameSystem>,
  ) {}

  async findAll(q: QueryProductsDto) {
    const qb = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.category', 'category')
      .leftJoinAndSelect('p.gameSystem', 'gameSystem');

    if (q.search) {
      const escaped = q.search.replace(/[\\%_]/g, '\\$&');
      qb.andWhere('p.name ILIKE :search', { search: `%${escaped}%` });
    }
    if (q.categoryId) qb.andWhere('p.categoryId = :categoryId', { categoryId: q.categoryId });
    if (q.gameSystemId) qb.andWhere('p.gameSystemId = :gameSystemId', { gameSystemId: q.gameSystemId });
    if (q.minPrice !== undefined) qb.andWhere('p.price >= :minPrice', { minPrice: q.minPrice });
    if (q.maxPrice !== undefined) qb.andWhere('p.price <= :maxPrice', { maxPrice: q.maxPrice });
    if (q.isBestseller !== undefined) qb.andWhere('p.isBestseller = :best', { best: q.isBestseller });

    qb.orderBy(`p.${q.sortBy ?? 'createdAt'}`, q.order ?? 'DESC')
      .addOrderBy('p.id', 'ASC') // stabilna kolejność między stronami
      .skip((q.page - 1) * q.limit)
      .take(q.limit);

    const [data, total] = await qb.getManyAndCount();
    return paginated(data, total, q.page, q.limit);
  }

  async findOne(id: string) {
    const product = await this.repo.findOne({
      where: { id },
      relations: { category: true, gameSystem: true },
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  async create(dto: CreateProductDto) {
    await this.assertRelationsExist(dto);
    try {
      const saved = await this.repo.save(
        this.repo.create({
          ...dto,
          imageUrl: dto.imageUrl ?? null,
          gameSystemId: dto.gameSystemId ?? null,
        }),
      );
      return this.findOne(saved.id);
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  /** PUT: pełna aktualizacja, pola opcjonalne wracają do wartości domyślnych, jeśli ich nie podano. */
  async update(id: string, dto: UpdateProductDto) {
    const product = await this.repo.findOne({ where: { id } }); // bez relacji, żeby nie nadpisały categoryId
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    await this.assertRelationsExist(dto);

    Object.assign(product, {
      name: dto.name,
      description: dto.description,
      price: dto.price,
      stock: dto.stock,
      sku: dto.sku,
      imageUrl: dto.imageUrl ?? null,
      isActive: dto.isActive ?? true,
      isBestseller: dto.isBestseller ?? false,
      categoryId: dto.categoryId,
      gameSystemId: dto.gameSystemId ?? null,
    });
    try {
      await this.repo.save(product);
    } catch (error) {
      this.rethrowUnique(error);
    }
    return this.findOne(id);
  }

  /** PATCH /products/:id/stock: podaj dokładnie jedno z pól: stock (ustaw) lub delta (zmień o). */
  async updateStock(id: string, dto: UpdateStockDto) {
    if ((dto.stock === undefined) === (dto.delta === undefined)) {
      throw new BadRequestException('Provide exactly one of: stock, delta');
    }
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw new NotFoundException(`Product ${id} not found`);

    const newStock = dto.stock ?? product.stock + (dto.delta as number);
    if (newStock < 0) throw new BadRequestException('Stock cannot be negative');

    product.stock = newStock;
    await this.repo.save(product);
    return this.findOne(id);
  }

  async remove(id: string) {
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    await this.repo.remove(product);
  }

  private async assertRelationsExist(dto: { categoryId: string; gameSystemId?: string | null }) {
    if (!(await this.categories.exists({ where: { id: dto.categoryId } }))) {
      throw new NotFoundException(`Category ${dto.categoryId} not found`);
    }
    if (dto.gameSystemId && !(await this.gameSystems.exists({ where: { id: dto.gameSystemId } }))) {
      throw new NotFoundException(`Game system ${dto.gameSystemId} not found`);
    }
  }

  private rethrowUnique(error: unknown): never {
    if (isPgError(error, PG_UNIQUE_VIOLATION)) {
      throw new ConflictException(uniqueViolationMessage(error, 'Product with this sku already exists'));
    }
    throw error;
  }
}
