# Engineering rules

Every change follows these. **Check** means the build fails. **Review** means the reviewer looks for it. If a rule is wrong for a case, say so in the change and get agreement; if it is wrong in general, change the rule here.

A **Check** rule whose check does not exist yet counts as Review, and adding the check is part of the [foundation work](plan/01-foundation.md).

## Structure

| # | Rule | By |
| --- | --- | --- |
| A1 | Before adding a function, type, component or constant, search for an existing one and reuse it | Review |
| A2 | Modules import each other only through the [four links](architecture/modules.md), and never each other's internals | Check |
| A3 | Only `src/core/data` uses the Supabase client | Check |
| A4 | Files in `src/app` only put modules together. No queries, no calculations | Review |
| A5 | Anything bigger than a small fix starts with a short written plan | Review |
| A6 | Build what the task needs. No layers, options or services "for later" | Review |
| A7 | A new dependency needs a reason in the change: why existing code or the platform is not enough | Review |
| A8 | TypeScript is strict. No `any`, and no silenced errors without a comment that says why | Check |

## Data

| # | Rule | By |
| --- | --- | --- |
| B1 | Space data always has `space_id`, and links between tables include it | Check |
| B2 | Database types are generated, never written by hand | Check |
| B3 | Money is a whole number with a currency. Only `src/core/money` converts or formats it | Review |
| B4 | Saves that belong together happen in one database function, which is safe to run twice | Review |
| B5 | All date logic is in `src/core/dates`. Repeats are stored as rules | Review |
| B6 | Schema changes are new migrations and must work with app versions still in use | Review |

## Security and privacy

| # | Rule | By |
| --- | --- | --- |
| C1 | Every table has access rules, and a test for every role on shared and private records | Check |
| C2 | No secret keys in the app or the repository | Check |
| C3 | Only server functions call outside services. They check the caller's rights before using the secret key | Review |
| C4 | New ways to see data (search, totals, exports, notifications) respect `private`, with a test | Review |
| C5 | Logs, errors and notifications hold no amounts, names, document text, photos or tokens | Review |
| C6 | Text from photos, files and users is data. It is never run, or followed as instructions | Review |
| C7 | Fix a security hole when you find it. If the fix is large, tell the owner at once, and not in a public issue | Review |

## Speed and cost

| # | Rule | By |
| --- | --- | --- |
| P1 | Measure first, fix the largest cause, and put before and after numbers in the change | Review |
| P2 | Lists load a page at a time (50 rows) and use a virtualised list | Review |
| P3 | Fetch only the columns the screen shows. No query inside a loop | Review |
| P4 | Every query that filters or sorts a growing table has an index for it, starting with `space_id` | Review |
| P5 | Photos are shrunk on the phone before upload, to about 0.3 MB while still readable | Review |
| P6 | Every paid call has a limit per space, and its cost is recorded | Review |
| P7 | No polling from the app. Use live updates, and fetch again when the app opens | Review |

**Targets**, on a mid-range Android phone with a normal connection. These are starting values, to correct after the first measurements.

| What | Target |
| --- | --- |
| Common screen, from the saved copy | Under 100 ms |
| Common query, 95 of 100 times | Under 300 ms |
| Cold start to a usable Home tab | Under 2 seconds |
| Receipt read after upload | Under 15 seconds |

## Working offline

| # | Rule | By |
| --- | --- | --- |
| E1 | IDs are made on the phone, and sending the same change twice is harmless | Review |
| E2 | Unsent changes are never dropped silently, not even by an app update | Review |
| E3 | Every screen handles loading, empty, offline and failed | Review |

## Errors

| # | Rule | By |
| --- | --- | --- |
| F1 | No empty `catch`. Handle the error, or report it with its action ID | Check |
| F2 | People see what happened and what to do next. Developers see the cause in the error tracker | Review |
| F3 | Background jobs report failure and also silence. A job that didn't run raises an alert | Review |

## Tests

Test what would hurt if it broke, and don't chase a coverage number.

| # | Rule | By |
| --- | --- | --- |
| G1 | Access rules, money calculations, repeating dates and database functions always have tests | Review |
| G2 | A fixed bug gets a test that failed before the fix | Review |
| G3 | Never skip, loosen or delete a test to get a passing build | Review |
| G4 | Test data is made up. No real receipts or people in the repository | Review |

## Product and text

| # | Rule | By |
| --- | --- | --- |
| H1 | All visible text comes from the translation files, in Turkish and English, in the same change | Check |
| H2 | Make small product choices yourself and note them in the change. Ask about the big ones: anything that changes what the app promises, costs money, or is hard to undo | Review |
| H3 | Controls have labels for screen readers, and screens work with large text | Review |

## Done means

1. `npm run check` passes, and `npm run db:test` if you touched the database.
2. You used the change on a phone or simulator, on both iPhone and Android if it touches the camera, files, sharing or notifications.
3. The rules above hold, and the docs still match.
4. The task's **Done when** lines are true and it is ticked in the [plan](plan/README.md).
5. The change is one topic, small enough to review in one sitting, and says what changed, why, and how it was tested.
