# Step 1: Foundation

Step done when: a change goes from code to a test phone with every check passing.

Start with the newest stable Expo version on the day the project is created, and check the current Expo and Supabase docs before relying on memory.

### [ ] FND-01 Create the app project [scaffold]
- Needs: nothing
- Build: Expo app in TypeScript with strict checking, routes in `src/app`, folders `src/core`, `src/links`, `src/features/money`, `calendar`, `shopping`, `documents`, and a tab for Home, Money, Calendar, Shopping and Documents.
- Done when: a fresh clone installs and starts on an iPhone and an Android phone or simulator by following the README.
- Status: built. The bundles for both phones are made and a test opens every tab. Still to do: start it once on an iPhone and an Android phone, then tick.

### [x] FND-02 Enforce module borders [scaffold]
- Needs: FND-01
- Build: a lint rule that blocks one feature from importing another's internals. Each feature's `index.ts` is its only public door, and modules meet only through `src/core` or the four files in `src/links` (due-dates, papers, proof, receipt-total).
- Done when: a deliberate cross-module import fails the lint check.
- Status: done. `eslint.config.js` holds the borders, and `tests/borders.test.ts` proves that forbidden imports fail.

### [x] FND-03 Local and test databases [scaffold]
- Needs: FND-01
- Assumes: S2
- Build: Supabase local setup with migrations in the repository, generated database types, and an example environment file with no real keys.
- Done when: one command creates the local database from zero, and another regenerates the types.

### [x] FND-04 Automatic checks on every change [scaffold]
- Needs: FND-02, FND-03
- Build: CI running `npm run check` (type check, lint, unit tests) and, as [database] work, the database tests. The build fails if any table has no access rule.
- Done when: a pull request shows the checks, and a table added without an access rule turns them red.
- Status: done. Both workflows pass on GitHub, and `supabase/tests/01_every_table.test.sql` fails if a table has no access rules.

### [ ] FND-05 Turkish and English text [scaffold]
- Needs: FND-01
- Assumes: Q1
- Build: all visible text comes from translation files, with the phone's language picking one. Dates, numbers and money are formatted by locale.
- Done when: switching the phone language changes every string, and a missing translation fails a check.
- Status: texts and money are done, and `tests/texts.test.ts` fails on a missing translation. Still to do: date formatting (with FND-11), and switching the language on a real phone.

### [x] FND-06 Money amounts [scaffold]
- Needs: FND-01
- Build: in `src/core`, amounts as whole numbers in the smallest unit with a currency.
- Done when: tests cover two currencies and no calculation uses decimal numbers.
- Status: done, in `src/core/money`.

### [ ] FND-07 Data layer [scaffold]
- Needs: FND-01, FND-03
- Assumes: S3, S4
- Build: screens never call the database directly. A data layer on TanStack Query keeps the last viewed data on the phone and a list of unsent changes. IDs are created on the phone.
- Done when: with the network off, a saved screen still shows, and a change made offline is sent once when the network returns, including after the app was closed.
- Status: built, and tested, also against the local database (`npm run test:server`). Still to do: the airplane-mode check on a real phone, once people can sign in (ACC-01). See the end of [offline.md](../architecture/offline.md) for what is not built.

### [ ] FND-08 Error tracking and action IDs [scaffold]
- Needs: FND-01
- Build: the scaffold is expected to give only the error reporting interface. Still to do [owner]: choose a service, connect it, and collect errors from the app and server functions in one place. Each user action gets an ID that follows it to the database. Logs never hold amounts, names or photos.
- Done when: a test error from a phone appears with its action ID and no personal data.
- Status: only the interface, in `src/core/observability`, and the action ID on every change.

### [ ] FND-09 Accounts and real environments [owner]
- Needs: FND-03
- Assumes: S2
- Build: Expo (EAS) account; separate Supabase test and live projects; Apple Developer and Google Play accounts; an Anthropic API key (needed by step 5). Secrets are stored in the services, never in the repository.
- Done when: the developer can deploy to the test project, and migrations reach test before live.

### [ ] FND-10 Builds on real phones
- Needs: FND-04, FND-09
- Build: EAS development and test builds. Use a development build rather than Expo Go, which does not support everything needed later (push notifications in particular).
- Done when: a merged change can be installed on a test iPhone and Android phone pointing at the test database.

### [ ] FND-11 Repeating dates and event times
- Needs: FND-01
- Build: in `src/core`, one set of helpers for repeat rules (short months use the last day), moved and skipped dates, event times with their time zone, and plain dates for birthdays. Bills and events both use it.
- Done when: tests cover "monthly on the 31st", 29 February, a daylight saving change, and a moved and a skipped date.
