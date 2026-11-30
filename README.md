# Katedra – sklep TableTop RPG

Projekt na zajęcia z Aplikacji Webowych (ćwiczenia 5–7): REST API (NestJS + PostgreSQL) i UI (React + MUI) uruchamiane w Dockerze.

Małe sklepy z grami fabularnymi prowadzą asortyment (podręczniki, kości, miniatury, maty, akcesoria dla Mistrza Gry) w arkuszach i na kartkach. Klienci nie mają prostego sposobu, żeby sprawdzić, co jest dostępne dla ich systemu (D&D 5e, Pathfinder, Zew Cthulhu itd.).

Katalog produktów sklepu RPG z REST API oraz interfejsem webowym: przeglądanie z paginacją i filtrowaniem oraz panel zarządzania asortymentem (CRUD).

## Uruchomienie

```bash
cp .env.example .env      # uzupełnij hasło i API_KEY
docker compose up --build
```

- API: http://localhost:3000/health
- UI: http://localhost:5173


## Zasady pracy z Gitem

- `main` jest zawsze stabilny, zmiany wchodzą przez Pull Request
- branche: `feature/...`, `fix/...`, `docs/...`
- commity w trybie rozkazującym: `feat: add Product entity`

## Status

- [x] Lab 5: szkielet BE i FE, Docker, model danych, kontrakt API
- [ ] Lab 6: CRUD, walidacja, paginacja, migracje, testy
- [ ] Lab 7: pełny FE
