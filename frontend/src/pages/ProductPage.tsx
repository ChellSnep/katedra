import { useParams } from 'react-router-dom';
import { Typography } from '@mui/material';

// Trasa: /product/:slug (np. /product/the-zone)
export default function ProductPage() {
  const { slug } = useParams();
  return <Typography variant="h5">Produkt: {slug}</Typography>;
}
