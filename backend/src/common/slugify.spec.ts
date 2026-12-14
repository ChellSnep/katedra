import { slugify } from './slugify';

describe('slugify', () => {
  it('zamienia spacje i wielkie litery', () => {
    expect(slugify('Podręczniki RPG')).toBe('podreczniki-rpg');
  });
  it('usuwa polskie znaki, w tym ł', () => {
    expect(slugify('Łódź Źrebię')).toBe('lodz-zrebie');
  });
  it('usuwa znaki specjalne i końcowe myślniki', () => {
    expect(slugify('  D&D 5e!  ')).toBe('d-d-5e');
  });
});
