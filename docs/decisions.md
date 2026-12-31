# Decisions and their reasons

**Decided** means the product owner chose it. **Suggested** means it is a working assumption: build on it, but it has not been confirmed. Questions still waiting for an answer are in [open-questions.md](open-questions.md).

| # | Choice | Status |
| --- | --- | --- |
| D1 | React Native with Expo | Decided |
| D2 | A person can belong to several homes | Decided |
| D3 | Official documents reachable and sendable in two taps | Decided |
| D4 | Homes and companies | Decided |
| D5 | The plan and rules live in the repository, for developers and AI tools | Decided |
| S1 | Both are "spaces", and homes launch first | Suggested |
| S2 | Supabase, hosted in Frankfurt | Suggested |
| S3 | The app talks to the database directly | Suggested |
| S4 | Simple offline first | Suggested |
| S5 | Files copied elsewhere every night | Suggested |
| S6 | Phones only at launch | Suggested |
| S7 | Sign in with an emailed code | Suggested |
| S8 | One app with strict module borders | Suggested |
| S9 | Access rules in the database | Suggested |
| S10 | Reminders sent by the server | Suggested |
| S11 | The scan queue sits in core | Suggested |

## The reasons

**D1. React Native with Expo.** One codebase for both phones. Start on the newest stable version on the day the project is created. On 31 December 2026 that is SDK 58, with [SDK 59 expected in early January](https://expo.dev/changelog/sdk-59-beta). Upgrade one version at a time, and soon after each release, because skipping versions makes upgrades harder.

**D2 and S1. Spaces.** Someone may run their own home and help run their parents'. Companies need nearly the same features. One idea, the space, covers all three without copying code. *Instead of:* a separate company app, or a home ID stored on the person, which allows only one home.

**D3. Documents is its own module.** "Find it and send it to my accountant" is a main reason to use the app, so it is not a folder inside Money.

**S2. Supabase.** Login, files, live updates and access rules come ready, and it is normal Postgres underneath. *Instead of:* our own server at DigitalOcean. That looks cheaper, but backups, updates and security become our job. *Costs us:* login, files and live updates would be hard to move. *Look again when:* cost or limits become a real problem, see [scaling.md](architecture/scaling.md).

**S3. No API server of our own.** Simple reads and saves need no server code, and the access rules protect them. *Costs us:* the tables are visible to the app, so a column can't be renamed freely while old app versions are in use. *Look again when:* a web app or a partner needs an API.

**S4. Simple offline.** A saved copy and a list of unsent changes cover shopping lists and quick entries. *Instead of:* a full sync service, which costs extra and is one more thing to run. *Look again when:* people need full history offline, or conflicts become a regular complaint.

**S5. Nightly file copies.** Supabase's backups do not include uploaded files, and here the files are the product.

**S6. Phones only.** The first users need it in the kitchen and the shop. A web version for accountants can come with company spaces.

**S7. Emailed code.** No passwords to store or reset. *Instead of:* Google or Facebook buttons. With those, Apple's guideline 4.8 also asks for a login option that protects privacy.

**S8. One app, strict borders.** The sections are mostly independent, but one small team is easier to run with one app and one database. Lint rules keep the borders. Without them, quickly written code, by people or AI, ends up with many copies of the same function. *Instead of:* microservices.

**S9. Rules in the database.** A forgotten check in a screen would show one family's money to another. In the database, one rule covers every screen, export and future app. *Costs us:* rules are harder to write and debug than app code, so every table is tested for every role.

**S10. Server reminders.** A reminder scheduled on a phone doesn't know that someone else moved the appointment. *Costs us:* a phone with no connection gets no reminder until it reconnects.

**S11. Scan queue in core.** Receipts and official documents are read the same way. Leaving `scans` in Shopping would make Documents depend on Shopping. The original plan listed it under Shopping.

## Left out on purpose

Microservices, message brokers, Kubernetes, extra caches, our own encryption or login system, tracing across services, and settings for things a good default can answer. [scaling.md](architecture/scaling.md) says which numbers would change that.

## Adding a decision

Add a row and a short paragraph: what was chosen, why, what it was chosen over, what it costs, and when to look again. Don't rewrite old reasons. If a choice is reversed, mark it "Replaced by" and add the new one.
