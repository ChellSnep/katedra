import { Route, Routes } from 'react-router-dom';
import { Container } from '@mui/material';
import SiteHeader from './components/SiteHeader';
import ProductListPage from './pages/ProductListPage';
import ProductFormPage from './pages/ProductFormPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import ProductPage from './pages/ProductPage';
import StaticPage from './pages/StaticPage';
import CollectionPage from './pages/CollectionPage';

export default function App() {
  return (
    <>
      <SiteHeader />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Routes>
          <Route path="/" element={<ProductListPage />} />
          <Route path="/products/katedra" element={<CollectionPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/pages/:name" element={<StaticPage />} />
          {/* panel sprzedawcy (bez linku w pasku, dostępny po adresie) */}
          <Route path="/products/new" element={<ProductFormPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/products/:id/edit" element={<ProductFormPage />} />
        </Routes>
      </Container>
    </>
  );
}
