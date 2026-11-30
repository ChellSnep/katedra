import { Link, NavLink } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import { styled } from '@mui/material/styles';

const MONO = "'Space Mono', 'Courier New', monospace";

// Linki górnego paska
const LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Buy now', to: '/product/katedra' },
  { label: 'Resources', to: '/pages/resources' },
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

const NavItem = styled(NavLink)({
  fontFamily: MONO,
  fontSize: '0.8125rem',
  color: '#000',
  textDecoration: 'none',
  textUnderlineOffset: 5,
  '&:hover, &.active': { textDecoration: 'underline' },
  '&:focus-visible': { outline: '2px solid #000', outlineOffset: 4 },
});

export default function SiteHeader() {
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
              <NavItem key={l.to} to={l.to} end={l.to === '/'}>
                {l.label}
              </NavItem>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}