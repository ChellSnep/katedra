import { useParams } from 'react-router-dom';
import { Typography } from '@mui/material';

// Trasa: /pages/:name (np. /pages/contact)
export default function StaticPage() {
  const { name } = useParams();
  return <Typography variant="h5">Strona: {name}</Typography>;
}
