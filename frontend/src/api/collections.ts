// Filtry dla strony /products/katedra?filter=<klucz>
// Parametry trafiają 1:1 do GET /products (zob. kontrakt API).
export const COLLECTION_FILTERS = {
  new: { label: 'New', params: { sortBy: 'createdAt', order: 'DESC' } },
  bestsellers: { label: 'Bestsellers', params: { isBestseller: true } },
} as const;

export type FilterKey = keyof typeof COLLECTION_FILTERS;
