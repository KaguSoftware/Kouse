# Kouse

A household management app for iPhone and Android: money, calendar, shopping with receipt scanning, and official documents, shared with the people you live with.

**Where it stands:** the foundation is in place. The app starts, has its five tabs, and has the shared data layer, text in Turkish and English, and enforced borders between modules. The features themselves are not built yet. [The build plan](docs/plan/README.md) says what comes next, task by task.

## Read first

- [AGENTS.md](AGENTS.md): the short version, for people and AI tools
- [docs/README.md](docs/README.md): architecture, rules, decisions and the plan

## Start

You need Node 22 or newer, and Docker for the local database.

```sh
npm install
npm run db:start             # local database; prints its address and publishable key
cp .env.example .env.local   # put those two values in here
npm start                    # then press i or a, or scan the code with a phone
```

Without `.env.local` the app still starts, but nothing is loaded or sent.

On a real phone, use your computer's network address in `.env.local` instead of `127.0.0.1`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run check` | Types, lint and unit tests. Must pass before you finish |
| `npm run bundle` | Puts both apps together, to prove that they build |
| `npm run db:reset` | Rebuilds the local database from the migrations |
| `npm run db:test` | Tests the access rules |
| `npm run test:server` | Tests the app's saving and loading against the local database |
| `npm run db:types` | Writes the database types after a schema change |

Add packages with `npx expo install <package>`, which picks the version that fits this Expo release.

## Built with

Expo and React Native, TypeScript, Expo Router, TanStack Query and Supabase. The reasons are in [docs/decisions.md](docs/decisions.md).
