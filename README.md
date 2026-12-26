# Yasar Card Care

A personal credit-card management application for organizing bill dates, payment status and reminders.

## Source layout

- `public/` — responsive web interface
- `worker.mjs`, `logic.mjs` — server and billing logic
- `schema.sql` — empty development schema
- `tests/` — automated tests using synthetic records

## Development checks

```bash
node --test tests/*.test.mjs
```

Configure an isolated development environment using the sample configuration. Keep all credentials outside Git. No live balances, personal card details, production identifiers or secret values are included.
