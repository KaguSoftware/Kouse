# Scaling and cost

**We add machinery when a number says so.** The design should carry Kouse to tens of thousands of homes with settings changes, not a rebuild.

## Expected running cost

| Homes | A month | Per home | Largest part |
| --- | --- | --- | --- |
| 100 | about $27 | 27 cents | Supabase base plan |
| 1,000 | about $69 | 7 cents | Supabase base plan |
| 10,000 | about $620 | 6 cents | Reading receipts and Expo |
| 50,000 | about $2,700 | 5 cents | Reading receipts |

This is an estimate from 31 December 2026, not a quote. It assumes 2.5 people per home and, per home each month, 10 scans and 4 documents at 0.3 MB, with a year of files kept; 50 MB of downloads per person; 2% of people connected at once; and about $2 per 1,000 scans. The database size at each step is a guess. Store fees, tax, email and error tracking are not included. Check it again with real numbers after the beta.

## What to change, and when

| When | Then |
| --- | --- |
| The first family outside the team joins | Move to Supabase Pro, from $25 a month. The free plan has no backups and pauses after a week without use |
| The database stays above about 60% busy, or common screens take over 300 ms | Fix the slowest queries first, then pick a bigger database size. It's a setting, not a rebuild |
| People need full history offline, or sync conflicts become a regular complaint | Replace the data layer with [PowerSync](https://powersync.com/pricing), from $49 a month. Only that layer changes |
| Exports or scans hit function limits | Move that one job to a small server of its own |
| Supabase itself gets too expensive or limiting | Move the database as it is, since it's normal Postgres. Login, files and live updates would need real work, so this is an exit, not a plan |

Until a row in this table comes true, do not add microservices, message brokers, Kubernetes, extra caches or a second database.

## What to measure

| Measure | Look at it when | Where |
| --- | --- | --- |
| Slowest queries, by total time | Weekly during beta | Supabase query performance (`pg_stat_statements`) |
| Time to load common screens | Every release | Error tracking tool |
| Cost per scan, and scans per space | Weekly | `scans` |
| Reminders sent late or failed | An alert | `reminder_deliveries` |
| Scans waiting over 10 minutes | An alert | `scans` |
| Nightly backup and file copy | An alert when one fails or is missing | The job's own report |

## Backups

Supabase's backups [do not include uploaded files](https://supabase.com/docs/guides/platform/backups), and in Kouse the files are the product. A nightly job copies new files to storage at another provider. A backup counts only once it has been restored: restore the database and the files into an empty project before launch, then twice a year.

## Before making something faster

1. Measure it on a mid-range Android phone, or with `explain analyze` as a signed-in person. Queries run as the admin skip the access rules and look faster than they are.
2. Fix the largest cause only.
3. Measure again, and write both numbers in the change.
