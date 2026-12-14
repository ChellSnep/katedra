import { Link, useLocation } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import { styled } from '@mui/material/styles';

const MONO = "'Space Mono', 'Courier New', monospace";

// Linki górnego paska. Zmień etykiety lub adresy tutaj.
const LINKS = [
  { label: 'Home', to: '/' },
  { label: 'New', to: '/products/katedra?filter=new' },
  { label: 'Bestsellers', to: '/products/katedra?filter=bestsellers' },
  { label: 'Buy now', to: '/product/the-zone' },
  { label: 'Resources', to: '/pages/resources' },
  { label: 'Press', to: '/pages/press' },
  { label: 'Contact', to: '/pages/contact' },
];

const Brand = styled(Link)({
  fontFamily: MONO,
  fontWeight: 700,
  fontSize: '2rem',
  letterSpacing: '0.02em',
  color: '#000',
  textDecoration: 'none',
  '&:focus-visible': { outline: '2px solid #000', outlineOffset: 4 },
});

const NavItem = styled(Link)({
  fontFamily: MONO,
  fontSize: '0.8125rem',
  color: '#000',
  textDecoration: 'none',
  textUnderlineOffset: 5,
  '&:hover, &[aria-current="page"]': { textDecoration: 'underline' },
  '&:focus-visible': { outline: '2px solid #000', outlineOffset: 4 },
});

export default function SiteHeader() {
  const { pathname, search } = useLocation();
  return (
    <Box component="header" sx={{ bgcolor: '#fff' }}>
      <Container maxWidth="lg">
        <Box sx={{ borderBottom: '1px solid #ddd', pt: 3, pb: 2.5 }}>
          <Box sx={{ textAlign: 'center', mb: 2.5 }}>
            <Brand to="/">Katedra</Brand>
          </Box>
          <Box
            component="nav"
            aria-label="Główna nawigacja"
            sx={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              columnGap: { xs: 2.5, sm: 5 },
              rowGap: 1,
            }}
          >
            {LINKS.map((l) => (
              <NavItem
                key={l.to}
                to={l.to}
                aria-current={pathname + search === l.to ? 'page' : undefined}
              >
                {l.label}
              </NavItem>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
