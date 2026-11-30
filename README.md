# Katedra – sklep TableTop RPG

Projekt na zajęcia z Aplikacji Webowych (ćwiczenia 5–7): REST API (NestJS + PostgreSQL) i UI (React + MUI) uruchamiane w Dockerze.

Pełna koncepcja (domena, user stories, ERD, kontrakt API, makiety, zasady Gita) jest w dokumencie „Katedra – Laboratorium 5, Krok 1”. Wklej jej najważniejsze części tutaj, żeby prowadzący widział je w repozytorium.

## Uruchomienie

```bash
cp .env.example .env      # uzupełnij hasło i API_KEY
docker compose up --build
```

- API: http://localhost:3000/health
- UI: http://localhost:5173

## Migracje (Lab 6)

```bash
docker compose exec backend npm run migration:generate -- src/migrations/InitSchema
docker compose exec backend npm run migration:run
```

## Zasady pracy z Gitem

- `main` jest zawsze stabilny, zmiany wchodzą przez Pull Request
- branche: `feature/...`, `fix/...`, `docs/...`
- commity w trybie rozkazującym: `feat: add Product entity`

## Status

- [x] Lab 5: szkielet BE i FE, Docker, model danych, kontrakt API
- [ ] Lab 6: CRUD, walidacja, paginacja, migracje, testy
- [ ] Lab 7: pełny FE
