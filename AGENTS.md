# Kouse: read this first

Kouse is a household management app for iPhone and Android: money, calendar, shopping with receipt scanning, and official documents. People share a **space** (a home, later also a company) and can belong to several. One Expo app in TypeScript, one Supabase project behind it.

## Before you write code

1. Find your task in [docs/plan/README.md](docs/plan/README.md). Do not start work whose **Needs** are unticked.
2. Read [docs/rules.md](docs/rules.md). It is short, and reviews are done against it.
3. Read only the architecture page your task touches:

| Your task touches | Read |
| --- | --- |
| Anything, the first time | [overview](docs/architecture/overview.md), [modules](docs/architecture/modules.md) |
| A table, column or query | [data model](docs/architecture/data-model.md), [access rules](docs/architecture/access.md) |
| Saving or loading in the app | [offline](docs/architecture/offline.md) |
| Dates, repeats, notifications | [reminders and dates](docs/architecture/reminders-and-dates.md) |
| Receipts or document reading | [scanning](docs/architecture/scanning.md) |
| Performance or running costs | [scaling](docs/architecture/scaling.md) |
| Changing a main choice | [decisions](docs/decisions.md), [open questions](docs/open-questions.md) |

4. For anything bigger than a small fix, write a short plan first: which existing code you reuse, which files and tables change, what could leak or be lost, and how you will test it.

## Where code goes

```
src/app/                 routes only: thin screens that put modules together
src/core/                shared: data, spaces, files, reminders, money, i18n, ui, config, observability
src/features/<module>/   money, calendar, shopping, documents; index.ts is the only public door
src/links/               the four places modules meet: due-dates, papers, proof, receipt-total
supabase/migrations/     tables, access rules, database functions
supabase/tests/          access tests for every table and role
supabase/functions/      server functions, the only code that calls outside services
```

## Never

- Never query Supabase outside `src/core/data`, or import another module's internals.
- Never add a table without access rules and a test for every role.
- Never put a secret key in the app, or in this repository. The repository is public.
- Never store money as a decimal number, or a repeating date as many copies.
- Never log amounts, names, document contents, photos or tokens.
- Never edit a migration that has reached the test or live database. Add a new one.
- Never weaken an access rule, a lint rule or a test to make a check pass.

## Commands

`npm start` runs the app. `npm run check` runs types, lint and unit tests, and must pass before you finish. `npm run db:start`, `db:reset`, `db:test` and `db:types` start, rebuild and test the local database and regenerate its types. `package.json` has the full list.

## Your training data may be out of date

Expo, React Native and Supabase change often. Check the docs for the versions in `package.json` before using an API from memory: [Expo](https://docs.expo.dev), [Supabase](https://supabase.com/docs), [TanStack Query](https://tanstack.com/query/latest).

## When you finish

Update the docs in the same change if you changed what they describe, tick the task, and say which small product choices you made. Leave the big ones in [open questions](docs/open-questions.md) to the product owner.
