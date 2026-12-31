# Kouse documentation

| I want to | Read |
| --- | --- |
| Understand the system in ten minutes | [architecture/overview.md](architecture/overview.md) |
| Know what to build next | [plan/README.md](plan/README.md) |
| Know what every change must respect | [rules.md](rules.md) |
| Know why something is the way it is | [decisions.md](decisions.md) |
| See what the product owner has not decided yet | [open-questions.md](open-questions.md) |

## Architecture

- [overview.md](architecture/overview.md): the parts and how a tap reaches the database
- [modules.md](architecture/modules.md): the modules, their borders and the four links
- [data-model.md](architecture/data-model.md): tables, shared columns, how money is stored
- [access.md](architecture/access.md): who sees what, and how the database enforces it
- [offline.md](architecture/offline.md): the saved copy, unsent changes and conflicts
- [reminders-and-dates.md](architecture/reminders-and-dates.md): repeats, time zones, push notifications
- [scanning.md](architecture/scanning.md): how receipts and documents are read
- [scaling.md](architecture/scaling.md): costs, limits, and what to change at which number

These pages describe the intended design. For exact column and function names, `supabase/migrations/` is the truth. If code and docs disagree on anything else, find out which is wrong and fix it in the same change.
