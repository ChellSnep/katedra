import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert, CircularProgress, List, ListItem, ListItemText, Typography } from '@mui/material';
import { api } from '../api/client';
import { COLLECTION_FILTERS, FilterKey } from '../api/collections';
import type { Paginated, Product } from '../api/types';

// Trasa: /products/katedra?filter=new | bestsellers (bez filtra = wszystkie)
export default function CollectionPage() {
  const [searchParams] = useSearchParams();
  const key = searchParams.get('filter');
  const filter = key && key in COLLECTION_FILTERS ? COLLECTION_FILTERS[key as FilterKey] : undefined;

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .get<Paginated<Product>>('/products', { params: { page: 1, limit: 12, ...filter?.params } })
      .then((res) => setItems(res.data.data))
      .catch(() => setError('Nie udało się pobrać produktów.'))
      .finally(() => setLoading(false));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>{filter?.label ?? 'Wszystkie produkty'}</Typography>
      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && items.length === 0 && <Typography>Brak produktów.</Typography>}
      <List>
        {items.map((p) => (
          <ListItem key={p.id} divider>
            <ListItemText primary={p.name} secondary={`${p.price.toFixed(2)} PLN`} />
          </ListItem>
        ))}
      </List>
    </>
  );
}
