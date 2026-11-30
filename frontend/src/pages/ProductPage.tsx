import { useParams } from 'react-router-dom';
import { Typography } from '@mui/material';

// Trasa: /product/:slug
export default function ProductPage() {
  const { slug } = useParams();
  return <Typography variant="h5">Produkt: {slug}</Typography>;
}