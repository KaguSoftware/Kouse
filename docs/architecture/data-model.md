# Data model

Exact columns are in `supabase/migrations/`, and the app's types are generated from them. This page gives the meaning and the rules that hold across tables. Tables marked *later* are designed but not needed at launch. Tables marked **+** support the original plan and were added while writing these docs. All tables exist except those marked *later* or *with* a task.

## On every table

| Column | Meaning |
| --- | --- |
| `id` | UUID made on the phone, so a record created offline keeps its identity and is never saved twice |
| `space_id` | The space it belongs to. Never changes |
| `created_by` | The login that created it, set by the server. Never changes, and becomes empty if that account is deleted |
| `created_at`, `updated_at` | Set by the database. `updated_at` also detects edit conflicts, see [offline.md](offline.md) |
| `deleted_at` | Set when deleted. The app hides the record for 30 days, then it is erased |
| `visibility` | `space` or `private`, on anything that can be private |

The app can't write `created_by`, `created_at` or `updated_at`: it has no right to those columns, so sending them is refused, not ignored.

Exceptions: `spaces` is its own space. `devices` belongs to a login. `activity` can only be added to. A detail row, such as a list item, has no `visibility` and follows its parent, and a file follows the records that use it.

## Core

| Table | Holds |
| --- | --- |
| `spaces` | Type (home or company), name, currency, time zone, plan |
| `people` | Everyone in a space, with a role. The login is optional, so a child or grandparent can be listed without one |
| `files` | Private photos and PDFs: where stored, name, type, size. Seen by its uploader and by whoever can see a record that uses it |
| `reminders` | The event or bill it is about, who gets it, how long before, and the next time to send, which only the server writes |
| `activity` | Who changed what and when. Records which fields changed, never their values |
| `scans` | The queue for reading photos: status, attempts, what was read, cost, and what it became. The app adds the row, and only the server writes the rest |
| `invites` **+** | Which listed person the link is for, hash of the link's code, expiry, used or cancelled |
| `devices` **+** *with CAL-05* | A login's phones and their push addresses |
| `reminder_deliveries` **+** *with CAL-06* | One row per reminder, date and phone, so nothing is sent twice |

`scans` was listed under Shopping in the original plan. It sits in core because Documents uses the same queue, and Documents must not depend on Shopping.

## Money

| Table | Holds |
| --- | --- |
| `bills` | What repeats, in or out: rent, salary, tax. Stored as a rule |
| `entries` | Real money in or out, and who paid. When it settles a bill, it names the bill and the date |
| `categories` | Per space, editable |
| `bill_changes` **+** | One moved or skipped bill date, like `event_changes` |

One bill date can have only one live entry. A unique index enforces this, so two people paying at once produce one payment.

## Calendar

| Table | Holds |
| --- | --- |
| `events` | Time, zone, repeat rule, who it is for. Birthdays are plain dates |
| `event_changes` | One moved or skipped date |
| `checklist_items` | Things to bring, optionally linked to a document |

## Shopping

| Table | Holds |
| --- | --- |
| `lists`, `list_items` | One row per item, so two people can tick different things freely |
| `purchases` | Confirmed items and prices. Later used to estimate what is at home |

## Documents

| Table | Holds |
| --- | --- |
| `documents` | Type, sender, date, period, amount, the file, and the payment it proves |

Search covers these fields in Turkish and English. Turkish needs care: `I` pairs with `ı`, and `İ` with `i`. The search text and the typed words go through the same one normalising function, which treats all four as the same letter and removes accents.

## Company (*later*)

`contacts` for clients and suppliers, and a tax number and tax rate on entries. Do not add these early.

## Money is stored exactly

- An amount is a whole number in the currency's smallest unit (kuruş, cents), stored as `bigint` with a currency code next to it.
- Not every currency has two decimals: the yen has none, the Kuwaiti dinar has three. Only the helper in `src/core/money` converts to and from text.
- Never add two currencies. Totals are per currency.
- A converted total is display only, and always shows the rate and date it used.
- Amounts are positive. A separate direction says in or out.

## Links between tables

- A link within a space includes the space: the foreign key is on `(space_id, category_id)`, not `category_id` alone. Otherwise a row could point at another home's record.
- Every foreign key has an index that starts with the column it is looked up by.
- A file is linked from an entry, a document or a scan. Attaching one needs the right to see it. If several records use a file, whoever can see one of them can open it.

## Functions that save across tables

| Function | Belongs to | Does |
| --- | --- | --- |
| `create_space` | Core | The space and its first owner |
| `create_invite` | Core | A link for one listed person. Replaces that person's older link |
| `accept_invite` | Core | Checks the code, joins the person, marks it used |
| `leave_space` | Core | Ends your own access. Refused for the last owner |
| `tick_item` | Shopping | Ticks or unticks. The only change a child can make |
| Confirm a scan (`confirm_scan`), *with SHP-07* | Shopping | Entry, purchases, photo link, ticked items |

A function that saves something the person did offline must be safe to run twice with the same input: the second run changes nothing and returns the same result. A resent request after a lost signal is normal. Invites need a connection, so they are the exception: a used link is refused.

Paying a bill date is a plain insert into `entries` with `bill_id` and `bill_date`. Making a record private is a plain update of `visibility`: the access rules hide its file, reminders, purchases, proof and activity with it, so nothing has to be kept in step.

## Deleting

1. Deleting sets `deleted_at` on the record, and it can be restored for 30 days.
2. A nightly job erases older records. Files are removed through the Storage API, not with SQL, which would leave the photo behind.
3. The nightly copy of files outside Supabase drops them too, within its own retention time.

Leaving a space and deleting an account are described in [access.md](access.md).

## Changing the schema

- One migration per change, never edited once it has left your machine.
- Older app versions stay on phones for months. Add new columns first, and remove old ones only when no supported version uses them.
- Regenerate the types in the same change.
- Step by step: [supabase/README.md](../../supabase/README.md).
