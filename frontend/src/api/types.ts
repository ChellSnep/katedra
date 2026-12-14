export interface Category { id: string; name: string; slug: string; createdAt: string }
export interface GameSystem { id: string; name: string; publisher: string | null; createdAt: string }

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  sku: string;
  imageUrl: string | null;
  isActive: boolean;
  isBestseller: boolean;
  category: Category;
  gameSystem: GameSystem | null;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
