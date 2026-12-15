/**
 * Dane przykładowe (idempotentne: jeśli w bazie są już produkty, nic nie robi).
 * Uruchomienie: npm run seed  (w Dockerze: docker compose exec backend npm run seed)
 */
import 'reflect-metadata';
import dataSource from './data-source';
import { Category } from './categories/category.entity';
import { GameSystem } from './game-systems/game-system.entity';
import { Product } from './products/product.entity';

const CATEGORIES = [
  { name: 'Podręczniki', slug: 'podreczniki' },
  { name: 'Kości', slug: 'kosci' },
  { name: 'Miniatury', slug: 'miniatury' },
  { name: 'Akcesoria', slug: 'akcesoria' },
];

const SYSTEMS = [
  { name: 'D&D 5e', publisher: 'Wizards of the Coast' },
  { name: 'Pathfinder 2e', publisher: 'Paizo' },
  { name: 'Zew Cthulhu', publisher: 'Chaosium' },
];

// [nazwa, opis, cena, stan, sku, kategoria, system, bestseller]
const PRODUCTS: [string, string, number, number, string, string, string | null, boolean][] = [
  ["Player's Handbook", 'Podstawowy podręcznik gracza D&D 5e.', 149.99, 12, 'DND5E-PHB-PL', 'Podręczniki', 'D&D 5e', true],
  ['Dungeon Master’s Guide', 'Podręcznik Mistrza Gry do D&D 5e.', 149.99, 8, 'DND5E-DMG-PL', 'Podręczniki', 'D&D 5e', false],
  ['Monster Manual', 'Bestiariusz do D&D 5e.', 149.99, 6, 'DND5E-MM-PL', 'Podręczniki', 'D&D 5e', true],
  ['Pathfinder 2e Core Rulebook', 'Podstawowy podręcznik Pathfindera 2. edycji.', 189.0, 3, 'PF2E-CRB-EN', 'Podręczniki', 'Pathfinder 2e', false],
  ['Zew Cthulhu: Podręcznik Badacza', 'Zasady gry grozy w świecie Lovecrafta.', 129.0, 5, 'COC7-KEEPER-PL', 'Podręczniki', 'Zew Cthulhu', true],
  ['Zestaw kości 7 szt. (czarny/złoty)', 'Komplet kości RPG D4–D20 + D%.', 39.0, 40, 'DICE-7-BLKGLD', 'Kości', null, true],
  ['Zestaw kości 7 szt. (przezroczysty)', 'Komplet kości RPG w przezroczystej wersji.', 29.0, 55, 'DICE-7-CLEAR', 'Kości', null, false],
  ['Kość D20 metalowa', 'Ciężka, metalowa kość D20.', 24.5, 20, 'DICE-D20-METAL', 'Kości', null, false],
  ['Miniatura: Smok czerwony', 'Malowana miniatura smoka do sesji D&D.', 79.9, 7, 'MINI-DRAGON-RED', 'Miniatury', 'D&D 5e', false],
  ['Miniatura: Goblin (zestaw 10 szt.)', 'Niemalowane miniatury goblinów.', 49.0, 18, 'MINI-GOBLIN-10', 'Miniatury', null, false],
  ['Mata bitewna 60×90 cm', 'Dwustronna mata z siatką do prowadzenia walk.', 59.0, 14, 'ACC-MAT-6090', 'Akcesoria', null, true],
  ['Ekran Mistrza Gry', 'Ekran z tabelami do D&D 5e.', 69.0, 10, 'ACC-DMSCREEN-5E', 'Akcesoria', 'D&D 5e', false],
];

async function seed() {
  await dataSource.initialize();
  await dataSource.runMigrations();
  const products = dataSource.getRepository(Product);

  if ((await products.count()) > 0) {
    console.log('Baza zawiera już produkty, pomijam seed.');
    await dataSource.destroy();
    return;
  }

  const categories = await dataSource.getRepository(Category).save(CATEGORIES);
  const systems = await dataSource.getRepository(GameSystem).save(SYSTEMS);
  const cat = (name: string) => categories.find((c) => c.name === name)!.id;
  const sys = (name: string | null) => (name ? systems.find((s) => s.name === name)!.id : null);

  await products.save(
    PRODUCTS.map(([name, description, price, stock, sku, category, system, isBestseller]) =>
      products.create({
        name, description, price, stock, sku, isBestseller,
        categoryId: cat(category),
        gameSystemId: sys(system),
      }),
    ),
  );
  console.log(`Dodano: ${categories.length} kategorie, ${systems.length} systemy, ${PRODUCTS.length} produktów.`);
  await dataSource.destroy();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
