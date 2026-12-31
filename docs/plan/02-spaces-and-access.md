# Step 2: Spaces and access

Step done when: access tests pass for every role and nobody can read another home.

A "space" is a home now and a company later. Everything belongs to one.

### [ ] ACC-01 Sign-up and sign-in
- Needs: FND-07, FND-09
- Assumes: S7
- Build: emailed one-time code, sign-out, session kept on the phone.
- Done when: a new person can sign up and reopen the app still signed in; signing out clears the data saved on the phone.

### [ ] ACC-02 Core tables [database]
- Needs: FND-03
- Assumes: Q2, Q3, S1
- Build: `spaces` (home or company, currency, time zone, plan), `people` (with a role and an optional login), `files`, `reminders`, `activity`. Every table has `id`, `space_id`, `created_by`, `created_at`, `updated_at`, `deleted_at`, and `visibility` where a record can be private.
- Done when: the migrations apply from zero and a client cannot change a space's plan.
- Status: built, with `invites` and `scans` as well. Tick when the database check has passed on a pull request.

### [ ] ACC-03 Access rules and role tests [database]
- Needs: ACC-02, FND-04
- Build: one indexed function listing the signed-in person's spaces, used by every rule. A test harness that runs each table against owner, adult, child, accountant and an outsider. Private file storage with links that expire.
- Done when: an outsider can read, write and download nothing; a private record is invisible to other members; new tables can be added to the tests in a few lines.
- Status: built: `supabase/tests/`. Tick when the database check has passed on a pull request.

### [ ] ACC-04 Create, switch and set up homes
- Needs: ACC-01, ACC-03
- Assumes: Q3
- Build: create a home, pick currency and time zone, switch between homes, add people without a login.
- Done when: one person with two homes sees each one's data only, including after switching offline.

### [ ] ACC-05 Invites and roles
- Needs: ACC-04
- Assumes: Q3
- Build: invite by link with an expiry and a limit on how many can be made; the link opens the app; the owner changes roles and removes members.
- Done when: a used, expired or cancelled link is refused, and a removed member loses access, including to the copy saved on their phone once it reconnects.
- Status: the database part is built and tested (`create_invite`, `accept_invite`, `leave_space`, the last owner rule). The app side is not.

### [ ] ACC-06 Private or shared
- Needs: ACC-04
- Build: one reusable control for choosing who sees a record, used by every later module.
- Done when: the access tests show a private record and its file and reminder are hidden from other members.

### [ ] ACC-07 Delete and restore
- Needs: ACC-03
- Build: deleting hides a record; it can be restored for 30 days; a timed job then erases it and its files.
- Done when: tests show both the restore and the final erase.

### [ ] ACC-08 Account deletion
- Needs: ACC-05, ACC-07
- Assumes: Q4
- Build: deletion inside the app, offering to hand shared records to another owner first. Google Play also asks for a web page where deletion can be requested.
- Done when: after deletion the person cannot sign in, their private data and files are gone, and shared records handed over still work. Later modules add their own tables to this and its test.
