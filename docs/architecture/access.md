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

## How a rule is written

All rules call one small function that lists the spaces where the signed-in person may do something:

```sql
create policy entries_select on public.entries
for select to authenticated
using (
  space_id in (select private.my_space_ids('money', 'read'))
  and (visibility = 'space' or created_by = (select auth.uid()))
);
```

The first argument is the area: core, money, calendar, shopping or documents. The function holds the role table above, so roles live in one place. The code is the truth for its exact name and arguments.

Why it looks like this:

- Written as `in (select ...)` with no column from the row passed in, the function runs once per query instead of once per row. [Supabase recommends this](https://supabase.com/docs/guides/database/postgres/row-level-security-performance).
- `to authenticated` skips the rule for visitors who are not signed in.
- `space_id` is the first column of the main index on every table.
- App queries also filter by `space_id`. The rule protects, the filter makes it fast.

## Traps

| Trap | What to do |
| --- | --- |
| A read rule that hides deleted rows makes the delete itself fail, because the row stops being readable as it is saved | Rules ignore `deleted_at`. The data layer filters it |
| An update could move a record to another space or change who made it | `space_id` and `created_by` can't change, enforced by a trigger |
| Insert and update rules that check only the old row | Always write `with check`, not just `using` |
| A child may tick an item but not rename it, and RLS cannot limit columns | Ticking goes through a small database function |
| Receipts belong to Shopping, but show prices | Scans, receipt files and purchases use the money area. Children see lists, not prices |
| A view runs with its creator's rights and skips the rules | Create views with `security_invoker = true` |
| `security definer` functions skip the rules | Keep them in the `private` schema with `set search_path = ''`. The few that must be public (create a space, accept an invite, tick an item) are on a list the tests check |
| New tables may be open to the API by default, depending on the project's settings | Revoke default grants and grant each table on purpose. Give `anon` nothing |

## Files

- One private bucket. A file's path is `<space_id>/<file_id>`.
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

Every table is tested against owner, adult, child, accountant and an outsider, for read, add, change and delete, on both shared and private records. The build also fails when:

- a table has RLS off or no policy;
- `anon` has a grant;
- a `security definer` function is not on the list.
