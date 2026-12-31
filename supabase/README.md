# Database

Everything the database does is in this folder. The reasons are in [data model](../docs/architecture/data-model.md) and [access rules](../docs/architecture/access.md).

| Path | What it is |
| --- | --- |
| `migrations/` | Tables, access rules and functions, one file per module |
| `tests/` | `01` every table against every role, `02` privacy and files, `03` homes, invites and leaving |
| `seed.sql` | Made-up homes for development, with logins listed at the top |
| `config.toml` | Settings of the local database only |

There is no real Supabase project yet. Everything runs on your computer with Docker: `npm run db:start`, then `db:reset`, `db:test` and `db:types`.

## Add a table

1. `npx supabase migration new <name>`. Never edit a migration that has reached the test or live database.
2. Copy the shape of a table like `bills`: the standard columns, `visibility` if it can be private, links as `(space_id, x_id)`, and an index for each link.
3. Call `private.setup_table('public.<table>', '{columns only the server writes}')`. It turns on access rules, gives the app the columns it may write, keeps `updated_at` and records activity.
4. Write the policies: read, add, change, and a restrictive one for privacy. There is no policy for erasing, because the app never erases.
5. In `tests/01_every_table.test.sql`, add a record (two if it can be private) and one line saying who may do what. The test fails until you do.
6. `npm run db:reset && npm run db:test && npm run db:types`.

**Adding a column** to an existing table: call `setup_table` again with the same server columns, or the app can't write the new one.

**Adding a `file_id`** to a table: add the `check_file_link` trigger, and the table to the policy in `..._files_access.sql` through a new migration. Without the second, nobody but the uploader sees the file.

## Messages the app should handle

| Message | Meaning |
| --- | --- |
| `space_needs_an_owner` | The last owner tried to leave or step down |
| `invite_invalid` | Wrong, used, expired, replaced or cancelled link |
| `already_a_member`, `person_has_login`, `person_not_found`, `role_cannot_sign_in_yet`, `too_many_invites` | Inviting or joining was refused |
| `file_not_found` | Attaching a file the person can't see |
| `item_not_found` | Ticking an item the person can't see |
| `id_taken`, `not_signed_in` | Creating a home was refused |

## Not built yet

- Erasing records 30 days after they were deleted, files included (ACC-07), and account deletion (ACC-08). Deleting a login today leaves its private records in place, visible to nobody.
- `devices`, `reminder_deliveries` and working out `reminders.next_at` (CAL-05, CAL-06).
- Reading scans, the limit per space, and `confirm_scan` (SHP-05, SHP-07).
- Live updates (SHP-02) and document search (DOC-02).
- Child and accountant logins: the rules are written and tested, and `create_invite` and `accept_invite` refuse both until they are switched on.
