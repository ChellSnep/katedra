import { ApiProperty } from '@nestjs/swagger';
import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Category } from '../categories/category.entity';
import { GameSystem } from '../game-systems/game-system.entity';

@Entity('products')
export class Product {
  @ApiProperty({ format: 'uuid', example: '3f0c9a1e-52b7-4c3d-8e6f-1a2b3c4d5e6f' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: "Player's Handbook", maxLength: 150 })
  @Column({ length: 150 })
  name: string;

  @ApiProperty({ example: 'Podstawowy podręcznik gracza D&D 5e (wydanie polskie)' })
  @Column({ type: 'text' })
  description: string;

  // numeric zwracany z Postgresa jako string -> konwersja na number
  @ApiProperty({ example: 149.99, description: 'Cena w PLN' })
  @Column({
    type: 'numeric', precision: 10, scale: 2,
    transformer: { to: (v: number) => v, from: (v: string) => parseFloat(v) },
  })
  price: number;

  @ApiProperty({ example: 12, description: 'Stan magazynowy (szt.)' })
  @Column({ type: 'int', default: 0 })
  stock: number;

  @ApiProperty({ example: 'DND5E-PHB-PL', maxLength: 40 })
  @Column({ length: 40, unique: true })
  sku: string;

  @ApiProperty({ example: 'https://example.com/phb.jpg', nullable: true, type: String })
  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ example: false, description: 'Produkt pokazywany w widoku Bestsellers' })
  @Column({ default: false })
  isBestseller: boolean;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ApiProperty({ type: () => Category })
  @ManyToOne(() => Category, (category) => category.products, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column({ type: 'uuid', nullable: true })
  gameSystemId: string | null;

  @ApiProperty({ type: () => GameSystem, nullable: true })
  @ManyToOne(() => GameSystem, (system) => system.products, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'gameSystemId' })
  gameSystem: GameSystem | null;

  @ApiProperty({ example: '2026-12-01T10:00:00.000Z' })
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ApiProperty({ example: '2026-12-01T10:00:00.000Z' })
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
