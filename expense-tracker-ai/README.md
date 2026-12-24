# Tally

A personal expense tracker built with Next.js 14 (App Router), TypeScript and Tailwind CSS.
Expenses are stored in the browser's `localStorage`; there is no server or account.

## Run it

Needs Node.js 18.17 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

For a production build: `npm run build`, then `npm start`.
Checks: `npm run typecheck` and `npm run lint`.

## Layout

- `src/app`: routes (`/` dashboard, `/expenses` list), error and 404 pages
- `src/components`: UI. `ExpensesProvider` owns the data, `UIProvider` owns dialogs and messages
- `src/lib`: plain functions for dates, validation, storage, filters, analytics and CSV

## Good to know

- Currency and number format are the two constants at the top of `src/lib/format.ts`.
- Amounts are stored as integer cents and dates as `YYYY-MM-DD` strings.
- Clearing site data deletes your expenses. Export a CSV if you want a copy.
