import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';

// Osobna baza testowa (ustaw TEST_POSTGRES_DB, domyślnie "<POSTGRES_DB>_test")
process.env.POSTGRES_DB = process.env.TEST_POSTGRES_DB ?? `${process.env.POSTGRES_DB ?? 'katedra'}_test`;
process.env.API_KEY = 'e2e-key';

import { AppModule } from '../src/app.module';
import { setupApp, setupSwagger } from '../src/app.setup';

const AUTH = { Authorization: 'Bearer e2e-key' };

describe('Katedra API (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  let categoryId: string;
  let systemId: string;
  let productId: string;

  const productBody = () => ({
    name: "Player's Handbook",
    description: 'Podręcznik gracza',
    price: 149.99,
    stock: 12,
    sku: 'DND5E-PHB-PL',
    categoryId,
    gameSystemId: systemId,
  });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    setupSwagger(app);
    await app.init();
    await app.get(DataSource).query('TRUNCATE products, categories, game_systems CASCADE');
    http = request(app.getHttpServer());
  });

  afterAll(async () => {
    await app.close();
  });

  describe('podstawy', () => {
    it('GET /health zwraca 200', async () => {
      const res = await http.get('/health').expect(200);
      expect(res.body.status).toBe('ok');
    });

    it('Swagger UI działa pod /api/docs', async () => {
      await http.get('/api/docs').expect(200);
      const json = await http.get('/api/docs-json').expect(200);
      expect(Object.keys(json.body.paths)).toEqual(
        expect.arrayContaining(['/products', '/products/{id}', '/products/{id}/stock', '/categories', '/game-systems']),
      );
    });

    it('POST bez klucza API zwraca 401 w jednolitym formacie', async () => {
      const res = await http.post('/categories').send({ name: 'X' }).expect(401);
      expect(res.body).toEqual({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Missing or invalid API key',
      });
    });

    it('zły klucz API zwraca 401', async () => {
      await http.post('/categories').set('Authorization', 'Bearer zly').send({ name: 'X' }).expect(401);
    });
  });

  describe('kategorie i systemy gier', () => {
    it('tworzy kategorię i generuje slug z polskimi znakami', async () => {
      const res = await http.post('/categories').set(AUTH).send({ name: 'Podręczniki' }).expect(201);
      expect(res.body.slug).toBe('podreczniki');
      categoryId = res.body.id;
    });

    it('duplikat nazwy kategorii zwraca 409', async () => {
      const res = await http.post('/categories').set(AUTH).send({ name: 'Podręczniki' }).expect(409);
      expect(res.body.statusCode).toBe(409);
      expect(res.body.error).toBe('Conflict');
    });

    it('walidacja: pusta nazwa to 400 z listą komunikatów', async () => {
      const res = await http.post('/categories').set(AUTH).send({ name: '' }).expect(400);
      expect(Array.isArray(res.body.message)).toBe(true);
    });

    it('tworzy system gry', async () => {
      const res = await http
        .post('/game-systems').set(AUTH).send({ name: 'D&D 5e', publisher: 'Wizards of the Coast' }).expect(201);
      systemId = res.body.id;
    });

    it('nieistniejące id to 404, a zły format id to 400', async () => {
      await http.get('/categories/00000000-0000-4000-8000-000000000000').expect(404);
      await http.get('/categories/abc').expect(400);
    });

    it('PUT aktualizuje kategorię', async () => {
      const res = await http.put(`/categories/${categoryId}`).set(AUTH).send({ name: 'Podręczniki RPG' }).expect(200);
      expect(res.body.slug).toBe('podreczniki-rpg');
    });
  });

  describe('produkty', () => {
    it('tworzy produkt i zwraca go z kategorią i systemem', async () => {
      const res = await http.post('/products').set(AUTH).send(productBody()).expect(201);
      expect(res.body.price).toBe(149.99);
      expect(res.body.isBestseller).toBe(false);
      expect(res.body.category.id).toBe(categoryId);
      expect(res.body.gameSystem.name).toBe('D&D 5e');
      productId = res.body.id;
    });

    it('duplikat sku to 409', async () => {
      const res = await http.post('/products').set(AUTH).send(productBody()).expect(409);
      expect(res.body.message).toContain('sku');
    });

    it('nieistniejąca kategoria to 404', async () => {
      await http
        .post('/products').set(AUTH)
        .send({ ...productBody(), sku: 'X-1', categoryId: '00000000-0000-4000-8000-000000000000' })
        .expect(404);
    });

    it('walidacja: ujemna cena, nieznane pole i zły typ to 400', async () => {
      const res = await http
        .post('/products').set(AUTH)
        .send({ ...productBody(), sku: 'X-2', price: -5, stock: 1.5, hack: true })
        .expect(400);
      expect(res.body.message).toEqual(
        expect.arrayContaining([
          'price must not be less than 0',
          'stock must be an integer number',
          'property hack should not exist',
        ]),
      );
    });

    it('GET /products/:id zwraca szczegóły', async () => {
      const res = await http.get(`/products/${productId}`).expect(200);
      expect(res.body.sku).toBe('DND5E-PHB-PL');
    });

    it('PUT aktualizuje produkt (pełna zamiana)', async () => {
      const res = await http
        .put(`/products/${productId}`).set(AUTH)
        .send({ ...productBody(), price: 129, isBestseller: true })
        .expect(200);
      expect(res.body.price).toBe(129);
      expect(res.body.isBestseller).toBe(true);
    });

    it('PATCH stock: delta zmienia stan, ujemny wynik to 400, oba pola naraz to 400', async () => {
      const res = await http.patch(`/products/${productId}/stock`).set(AUTH).send({ delta: -2 }).expect(200);
      expect(res.body.stock).toBe(10);
      await http.patch(`/products/${productId}/stock`).set(AUTH).send({ stock: 30 }).expect(200);
      await http.patch(`/products/${productId}/stock`).set(AUTH).send({ delta: -100 }).expect(400);
      await http.patch(`/products/${productId}/stock`).set(AUTH).send({ delta: 1, stock: 1 }).expect(400);
      await http.patch(`/products/${productId}/stock`).set(AUTH).send({}).expect(400);
    });
  });

  describe('lista produktów: paginacja, filtry, sortowanie', () => {
    beforeAll(async () => {
      const more = [
        { name: 'Zestaw kości', sku: 'DICE-1', price: 39, isBestseller: true, gameSystemId: null },
        { name: 'Mata bitewna', sku: 'MAT-1', price: 59, isBestseller: false, gameSystemId: null },
        { name: 'Ekran Mistrza Gry', sku: 'SCREEN-1', price: 69, isBestseller: false, gameSystemId: systemId },
      ];
      for (const p of more) {
        await http.post('/products').set(AUTH).send({ ...productBody(), ...p }).expect(201);
      }
    });

    it('zwraca dane i meta paginacji', async () => {
      const res = await http.get('/products?page=1&limit=2').expect(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.meta).toEqual({ page: 1, limit: 2, total: 4, totalPages: 2 });
      const page2 = await http.get('/products?page=2&limit=2').expect(200);
      expect(page2.body.data).toHaveLength(2);
      const ids = [...res.body.data, ...page2.body.data].map((p: any) => p.id);
      expect(new Set(ids).size).toBe(4); // brak powtórzeń między stronami
    });

    it('limit powyżej 100 i page=0 to 400', async () => {
      await http.get('/products?limit=101').expect(400);
      await http.get('/products?page=0').expect(400);
    });

    it('search jest niewrażliwy na wielkość liter', async () => {
      const res = await http.get('/products?search=KOŚCI').expect(200);
      expect(res.body.data.map((p: any) => p.name)).toEqual(['Zestaw kości']);
    });

    it('filtr bestsellerów (widok Bestsellers)', async () => {
      const res = await http.get('/products?isBestseller=true').expect(200);
      expect(res.body.data.map((p: any) => p.sku).sort()).toEqual(['DICE-1', 'DND5E-PHB-PL']);
    });

    it('filtr po systemie gry i zakresie cen', async () => {
      const bySystem = await http.get(`/products?gameSystemId=${systemId}`).expect(200);
      expect(bySystem.body.meta.total).toBe(2);
      const byPrice = await http.get('/products?minPrice=50&maxPrice=100').expect(200);
      expect(byPrice.body.data.map((p: any) => p.sku).sort()).toEqual(['MAT-1', 'SCREEN-1']);
    });

    it('sortowanie po cenie rosnąco i malejąco', async () => {
      const asc = await http.get('/products?sortBy=price&order=ASC').expect(200);
      expect(asc.body.data.map((p: any) => p.price)).toEqual([39, 59, 69, 129]);
      const desc = await http.get('/products?sortBy=price&order=DESC').expect(200);
      expect(desc.body.data[0].price).toBe(129);
    });

    it('widok New: najnowszy produkt jest pierwszy', async () => {
      const res = await http.get('/products?sortBy=createdAt&order=DESC').expect(200);
      expect(res.body.data[0].sku).toBe('SCREEN-1');
    });

    it('niedozwolone pole sortowania to 400', async () => {
      await http.get('/products?sortBy=password').expect(400);
    });
  });

  describe('usuwanie', () => {
    it('nie można usunąć kategorii z produktami (409)', async () => {
      const res = await http.delete(`/categories/${categoryId}`).set(AUTH).expect(409);
      expect(res.body.message).toContain('products');
    });

    it('usunięcie systemu gry zeruje gameSystem w produktach', async () => {
      await http.delete(`/game-systems/${systemId}`).set(AUTH).expect(204);
      const res = await http.get(`/products/${productId}`).expect(200);
      expect(res.body.gameSystem).toBeNull();
    });

    it('usuwa produkty (204), a potem kategorię; ponowne usunięcie to 404', async () => {
      const list = await http.get('/products?limit=100').expect(200);
      for (const p of list.body.data) {
        await http.delete(`/products/${p.id}`).set(AUTH).expect(204);
      }
      await http.delete(`/products/${productId}`).set(AUTH).expect(404);
      await http.delete(`/categories/${categoryId}`).set(AUTH).expect(204);
    });
  });
});
