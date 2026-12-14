import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from '../products/product.entity';

@Entity('categories')
export class Category {
  @ApiProperty({ format: 'uuid', example: '5b0f4a0e-3c52-4e1a-9a52-2f1d3a6e9c10' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Podręczniki', maxLength: 80 })
  @Column({ length: 80, unique: true })
  name: string;

  @ApiProperty({ example: 'podreczniki', maxLength: 100 })
  @Column({ length: 100, unique: true })
  slug: string;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @ApiProperty({ example: '2026-12-01T10:00:00.000Z' })
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
