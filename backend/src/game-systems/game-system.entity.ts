import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from '../products/product.entity';

@Entity('game_systems')
export class GameSystem {
  @ApiProperty({ format: 'uuid', example: '7c1e2d3f-8a4b-4c6d-b1e2-0a9f8e7d6c5b' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'D&D 5e', maxLength: 100 })
  @Column({ length: 100, unique: true })
  name: string;

  @ApiProperty({ example: 'Wizards of the Coast', nullable: true, type: String })
  @Column({ type: 'varchar', length: 100, nullable: true })
  publisher: string | null;

  @OneToMany(() => Product, (product) => product.gameSystem)
  products: Product[];

  @ApiProperty({ example: '2026-12-01T10:00:00.000Z' })
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
