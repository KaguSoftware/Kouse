# Access rules

The database decides who sees what, not the screens. Postgres row level security (RLS) is on for every table, so a missing check in the app does not leak data.

## Who can do what

| | Owner | Adult | Child | Accountant |
| --- | --- | --- | --- | --- |
| Shared money, bills, purchases, receipts | Edit | Edit | Hidden | View |
| Shared documents | Edit | Edit | Hidden | View and download |
| Shared events and checklists | Edit | Edit | View | Hidden |
| Shared shopping lists | Edit | Edit | View and tick | Hidden |
| Names of people in the space | Edit | View, and add people without a login | View | View |
| Invites, roles, removing people, plan, deleting the space | Yes | No | No | No |
| Someone else's private records | Hidden | Hidden | Hidden | Hidden |

- **Owners cannot see other people's private records.** There is no override.
- Someone outside the space sees nothing at all, not even that it exists.
- A person can hold different roles in different spaces.
- Every space keeps at least one owner. The database refuses to remove the last one.
- Child logins and accountant access are designed and tested now and switched on later ([Q3](../open-questions.md)).

## Private means private everywhere

When a record is private:

- its file, scan, purchases, reminders and activity follow the same rule;
- search never returns it to others;
- shared totals leave it out, for everyone, and say "shared entries only". Otherwise a salary could be worked out by subtraction;
- its push notification says only "You have a reminder";
- an ID linking to it from a shared record shows as nothing, not as "private item".

Only the person who created a record can make it private.

The rules do this by looking at the linked record too: an entry of a private bill, or proof of a private payment, stays hidden from others even if it was itself saved as `space`.

## How a rule is written

All rules call one small function that lists the spaces where the signed-in person may do something:

```sql
create policy "adults and accountants read" on public.bills for select to authenticated
  using (space_id = any (array(select private.my_space_ids('money', 'read'))));

create policy "private stays private" on public.bills as restrictive for all to authenticated
  using (visibility = 'space' or created_by = (select auth.uid()));
```

The first argument is the area: `core`, `money`, `documents`, `calendar` or `shopping`. The second is `read`, `write`, `tick` or `manage` (owners only). The function holds the role table above, so roles live in one place.

A `restrictive` rule applies on top of the others, to reading, adding and changing alike. That way the privacy rule is written once per table.

Why it looks like this:

- With no column from the row passed in, the function runs once per query instead of once per row. [Supabase recommends this](https://supabase.com/docs/guides/database/postgres/row-level-security-performance).
- `= any (array(select ...))` rather than `in (select ...)`. Both give the same answer, but only the first can use the `space_id` index inside nested rules. With 200,000 made-up entries, loading 50 across a person's homes took 37 ms with the second and under 1 ms with the first.
- `to authenticated` skips the rule for visitors who are not signed in.
- `space_id` is the first column of the main index on every table.
- App queries also filter by `space_id`. The rule protects, the filter makes it fast.

## Traps

| Trap | What to do |
| --- | --- |
| A read rule that hides deleted rows makes the delete itself fail, because the row stops being readable as it is saved | Rules ignore `deleted_at`. The data layer filters it |
| An update could move a record to another space or change who made it | The app has no right to write those columns. `private.setup_table()` sets this for every table |
| Insert and update rules that check only the old row | Always write `with check`, not just `using` |
| A child may tick an item but not rename it, and RLS cannot limit columns | Ticking goes through a small database function |
| Receipts belong to Shopping, but show prices | Scans, receipt files and purchases use the money area. Children see lists, not prices |
| A view runs with its creator's rights and skips the rules | Create views with `security_invoker = true` |
| `security definer` functions skip the rules | Always `set search_path = ''`, and check rights inside. Helpers go in the `private` schema. The few that the app calls (`create_space`, `create_invite`, `accept_invite`, `leave_space`, `tick_item`) are on a list the tests check |
| New tables may be open to the API by default, depending on the project's settings | Default grants are off. `private.setup_table()` opens a table. Give `anon` nothing |
| A column name inside a rule's subquery can match the inner table instead: `name` in a rule on stored files once meant `files.name` | Write the table name in front |

## Files

- One private bucket, `files`. A file's path is `<space_id>/<file_id>`, ready to use in `files.path`.
- An uploaded file can't be replaced or removed by the app. A resent upload answers "already exists", which counts as success.
- The `files` row is created first, and the upload is allowed only if that row exists and is yours. Reading a file needs the right to read its row.
- Links to files expire within minutes. They are made when needed and never stored.
- Sending a document to someone uses the phone's share sheet with the file itself, not a public link.

## Live updates

Lists update live. The database sends only a small "this list changed" message on the space's private channel, and each phone then fetches the list under its own access rules. The message holds IDs, never contents. Joining the channel needs membership of the space. Supabase [recommends this method (Broadcast)](https://supabase.com/docs/guides/realtime/subscribing-to-database-changes) over listening to table changes, for scale and security.

## Keys

- The app holds only the publishable key. It is safe to ship, because the rules above still apply.
- The secret key skips every rule. Only server functions use it, and each must check the caller's rights itself before acting for them.
- Do not use the older `anon` and `service_role` keys. [Supabase is retiring them in early 2027](https://supabase.com/docs/guides/getting-started/api-keys).

## Joining, leaving and deleting

- **Invite:** a link with a random code. Only its hash is stored. It works once, expires after 7 days, can be cancelled, and the number per space is limited.
- **Removed from a space:** access ends at the database at once. The phone deletes its saved copy of that space the next time it connects.
- **Account deletion:** starts inside the app. The person can first hand shared records to another owner. Their private records and files are then erased. What happens to shared records is open: [Q4](../open-questions.md).

## Tests

Every table is tested against owner, adult, child, accountant, an outsider and a visitor, for read, add, change and delete, on both shared and private records. The expected rights are one line per table in `supabase/tests/01_every_table.test.sql`. The build also fails when:

- a table is missing from the test, has RLS off or has no policy;
- `anon` has a grant;
- a `security definer` function is not on the list.
