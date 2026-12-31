# Architecture overview

Kouse is one app on one database, split into clear parts. Everything belongs to a **space**, which is a home or a company. Money, calendar, shopping and documents are separate modules on a shared core, so one can grow or be replaced without breaking the others.

```mermaid
flowchart TB
  subgraph Phone["Phone app (Expo, iPhone and Android)"]
    Screens["Home, Money, Calendar, Shopping, Documents"] --> Data["Data layer: saved copy and unsent changes"]
  end
  subgraph Supabase
    Login
    DB["Postgres, with access rules on every table"]
    Files["Private files"]
    Live["Live updates"]
    Fn["Server functions"]
    Timer --> Fn
    Fn --> DB
    Fn --> Files
  end
  subgraph Outside["Outside services"]
    Claude["Claude reads receipts"]
    Push["Expo push notifications"]
    Stores["App store payments"]
  end
  Data -->|"reads and saves as the signed-in person"| DB
  Data --> Login
  Data --> Files
  Live -->|"something changed"| Data
  Fn --> Claude
  Fn --> Push
  Stores --> Fn
```

Error tracking receives errors from both the app and the server functions.

## The five ideas everything rests on

1. **Every record carries its space.** `space_id` is on every table that holds space data. This makes several homes, companies and access control work with the same code.
2. **The database decides who sees what.** Access rules run inside Postgres on every read and write. A bug in a screen must not be able to leak data.
3. **Screens never talk to the database.** They use the data layer in `src/core/data`. That is where the saved copy, unsent changes and conflicts are handled, and it is the one part to replace if offline needs grow.
4. **Only server functions talk to the outside.** No secret keys sit on phones.
5. **Changes that belong together happen in one database function.** Either all of it saves, or none.

## Which path does a change take?

| Kind of work | How |
| --- | --- |
| Read, or save one row | App to database directly, under the access rules |
| Save several rows that belong together (confirm a scan, pay a bill) | One database function |
| Needs a secret, an outside service or heavy work (scan, push, ZIP) | A server function |
| Happens on a schedule (reminders, retries, clean-up) | The timer (`pg_cron`), which calls a database or server function |

There is no separate API server. Add one when a web app or a partner needs it.

## Following one action

Ticking "milk" in a shop with no signal:

1. The Shopping screen calls a function from its own module, which calls the data layer.
2. The data layer updates the saved copy, so the tick shows at once, and adds the change to the unsent list with an **action ID**.
3. When the signal returns, the change is sent with the action ID in the `x-action-id` header.
4. Postgres checks the access rules and saves the row.
5. Other phones in the space hear that the list changed and fetch it again, under their own access rules.

If a step fails, the action ID finds it in the error tracker and in the database's activity.

## Where effort should go

Most of the app is straightforward. Three things are not: keeping private data private across several homes, repeating dates, and working offline. They get the most care and the most tests.

## Environments

| Environment | Used for | Data |
| --- | --- | --- |
| Local | Development and automatic checks | Made-up data, rebuilt from the migrations |
| Test | Builds on real phones | Made-up data |
| Live | Real people | Never copied to the other two |

A change reaches test before live. Database changes only travel as migration files.
