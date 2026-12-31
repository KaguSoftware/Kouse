# Modules and their borders

| Part | Owns |
| --- | --- |
| **Core** `src/core` | People, spaces, access, files, reminders, activity, the scan queue, dates, money amounts, text in both languages, shared UI, the data layer |
| **Money** `src/features/money` | Bills, entries, categories, totals |
| **Calendar** `src/features/calendar` | Events, moved and skipped dates, checklists |
| **Shopping** `src/features/shopping` | Lists, items, receipt confirmation, purchases and price history |
| **Documents** `src/features/documents` | Official papers, search, sending, the monthly export |

A module owns its screens, logic and tables. It never reaches into another module's tables or files.

## The four links

Modules meet in four places only, one file each in `src/links`:

| Link | Used by | Provided by | What it does |
| --- | --- | --- | --- |
| `due-dates` | Calendar | Money | A bill's due date shows in the calendar |
| `papers` | Calendar | Documents | An appointment lists the papers to bring |
| `proof` | Documents | Money | An official document is attached to the payment it proves |
| `receipt-total` | Shopping | Money | A shop receipt becomes one expense |

The links never form a circle: Money uses no other module, Documents uses only Money.

## Import rules

ESLint enforces these. A violation fails the build.

| Code in | May import |
| --- | --- |
| `src/app` | Any module's `index.ts`, and core |
| `src/features/x` | Itself, core, and the links where it is the user |
| `src/links` | Its provider's `index.ts`, and core |
| `src/core` | Core only |

- `index.ts` is a module's only public door. Export the least that callers need, and no database row types that others would then depend on.
- When a screen needs both sides of a link, put it together in `src/app`. Example: an entry's page shows its proof. The route loads the entry from Money and the document from Documents. Money does not import Documents.
- The Home tab works the same way. It has no tables of its own.

## The database side of the borders

Imports are only half of it. SQL can cross a border without anyone noticing.

- A module's queries touch only its own tables and core tables.
- A database function that saves across modules is named after what the person did, such as `confirm_scan`, and belongs to the module that starts it. It is listed in [data-model.md](data-model.md).
- No views or triggers that quietly join modules.

## Where does new code go?

1. Does it exist already? Search core and the module first, and extend it.
2. Does only one module need it? It stays in that module.
3. Do two modules need the same logic, and would a change to one always be a change to both? Move it to core.
4. Does one module need data from another? Use a link. A fifth link is an architecture change: add it here and to [decisions.md](../decisions.md).

## Adding a module

Kitchen stock is the expected fifth module: it will read purchase history to estimate what is at home. A new module needs its folder with an `index.ts`, its tables with access rules and tests, its text in both languages, and an entry in the lint configuration and in this page.

Company features are not a second app. A space has a type, and modules are switched on or off per space. Do not scatter `if (company)` through screens. Ask core which features a space has.
