# Kouse build plan

Kouse is a household management app for iPhone and Android (React Native with Expo, on Supabase): money, calendar, shopping with receipt scanning, and official documents. Companies come after launch.

This folder says **what to build and in what order**. It is written so that a developer or an AI tool with no other context can pick up one task and finish it.

The architecture and engineering rules are not repeated here. Before your first task read:

- [Architecture overview](../architecture/overview.md) and [modules](../architecture/modules.md)
- [Engineering rules](../rules.md)
- [Data model](../architecture/data-model.md) and [access rules](../architecture/access.md)
- [Offline](../architecture/offline.md), [reminders and dates](../architecture/reminders-and-dates.md), [scanning](../architecture/scanning.md) and [scaling](../architecture/scaling.md), for tasks that touch them
- [Why things were decided](../decisions.md) and [open questions](../open-questions.md)

## Files

| File | What is in it |
| --- | --- |
| [product.md](product.md) | What each part does at launch, from the user's side |
| [01-foundation.md](01-foundation.md) | Step 1: project, environments, checks, text, data layer |
| [02-spaces-and-access.md](02-spaces-and-access.md) | Step 2: sign-up, homes, invites, roles, privacy, account deletion |
| [03-money-and-documents.md](03-money-and-documents.md) | Step 3: entries, repeating bills, totals, documents |
| [04-calendar-and-reminders.md](04-calendar-and-reminders.md) | Step 4: events, birthdays, checklists, push reminders |
| [05-shopping-and-scanning.md](05-shopping-and-scanning.md) | Step 5: live lists, receipt and document reading, price history |
| [06-home-and-beta.md](06-home-and-beta.md) | Step 6: home screen, real families, app stores |
| [after-launch.md](after-launch.md) | What waits until after launch |

## Build order

The core comes first, then one module at a time.

| Step | What gets built | The step is done when |
| --- | --- | --- |
| 1. Foundation | Project setup, test and real environments, automatic checks, error tracking, Turkish and English text, the data layer | A change goes from code to a test phone with every check passing |
| 2. Spaces and access | Sign-up, homes, invites by link, roles, private or shared, account deletion | Access tests pass for every role and nobody can read another home |
| 3. Money and documents | Entries, repeating bills, monthly totals, document upload, search and sharing | A bill can be found and sent in two taps |
| 4. Calendar and reminders | Events, birthdays, bills in the same view, checklists, push reminders | A reminder arrives once, on time, on both phones, including across a clock change |
| 5. Shopping and scanning | Live lists, offline ticking, receipt reading, price history | Scanning is checked on 100 real receipts, and lists survive airplane mode |
| 6. Home screen and beta | The week at a glance, a few real families, then the app stores | Backups have been restored once for real, files included |
| After launch | Company spaces first, then kitchen stock, chores and meals | Chosen from what the first families use |

## How to take a task

1. Pick an unticked task whose **Needs** are all ticked. Tasks in one step can run side by side when their needs allow it.
2. Check the **Assumes** line, if there is one. If that assumption has been answered differently (table below), update the task first.
3. Read the rules docs, then write a short plan before the code.
4. The task is finished when every line under **Done when** is true and the automatic checks pass. Tick its box in the same change.
5. If you have to depart from the plan, edit the plan in the same change and say why.

Every task that adds a table also adds its access rules and a test for every role. Every task that adds a screen ships its text in both Turkish and English. These are not repeated under each task.

## Task labels

- **[scaffold]**: the first project scaffold is expected to cover this. Check that it really meets **Done when** before ticking it.
- **[database]**: the first database work (schema, access rules, tests) is expected to cover some or all of this. Same check applies.
- **[owner]**: needs the product owner: an account, a payment or a decision. A developer cannot finish it alone.

## Working assumptions

None of these has been confirmed by the product owner. Build on them, keep them easy to change, and check here when a task says **Assumes**.

### Open questions

The questions and the working answer to each are in [open-questions.md](../open-questions.md). This table only says which tasks depend on them.

| ID | Question about | Tasks that depend on it |
| --- | --- | --- |
| Q1 | Turkey first, or everywhere | FND-05, BETA-04 |
| Q2 | How the app makes money | ACC-02, SHP-05, BETA-07 |
| Q3 | Logins for children | ACC-02, ACC-04, ACC-05 |
| Q4 | Shared records when an account is deleted | ACC-08 |
| Q5 | Sending receipt photos to an AI service | SHP-05, SHP-06, SHP-09 |

### Suggested choices

| ID | Suggestion | Tasks that depend on it |
| --- | --- | --- |
| S1 | Homes and companies are both "spaces", and homes launch first | ACC-02, and everything in after-launch.md |
| S2 | Supabase, hosted in Frankfurt | FND-03, FND-09, BETA-03 |
| S3 | The app talks to the database directly; anything touching several tables goes through one database function; no separate API | FND-07, MON-04, SHP-07 |
| S4 | Simple offline first (saved copy and unsent changes), not a sync service | FND-07, SHP-02 |
| S5 | Uploaded files are copied elsewhere every night, because Supabase backups do not include them | BETA-02 |
| S6 | Phones only; no web version at launch | All screens |
| S7 | Sign in with an emailed code at launch, with no Google or Facebook buttons | ACC-01 |

S7 is added by this plan. If a Google or other third-party sign-in is added, Apple requires a second, privacy-preserving login option as well (guideline 4.8).

Already decided by the owner: React Native with Expo, several homes per person, two-tap access to documents, and both homes and companies.
