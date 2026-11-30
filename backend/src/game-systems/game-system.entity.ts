import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from '../products/product.entity';

@Entity('game_systems')
export class GameSystem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  publisher: string | null;

  @OneToMany(() => Product, (product) => product.gameSystem)
  products: Product[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
