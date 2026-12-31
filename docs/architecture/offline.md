# Offline

**Remember, queue, resend.** The app keeps the last copy of what a person viewed and a list of changes not yet sent. Ticking a list in a shop with no signal works, then sends itself.

The saved copy is TanStack Query with storage on the phone. The unsent changes are a small queue of our own, the outbox. Both live inside `src/core/data`. It is deliberately not a full sync service. [scaling.md](scaling.md) says when to switch to one.

## What works without a signal

| Works | Needs a connection |
| --- | --- |
| Opening anything viewed recently | Records never opened on this phone |
| Adding and editing entries, events and list items | Invites, roles, account changes |
| Ticking items | Reading a receipt (the photo waits and is sent later) |
| Taking a photo of a receipt or document | Search beyond the saved copy, monthly export |

Show when the data was last updated if it is not fresh, and show that a change is still waiting to be sent. Never pretend that something was saved to the server.

## Two stores, two lifetimes

| | Saved copy | Unsent changes |
| --- | --- | --- |
| What | What the server last said | What the person did |
| Can be thrown away | Yes, at any time | **Never without telling the person** |
| Expires | Yes | No |
| On app update | May be cleared | Must still be readable |

Keep them apart. TanStack's persister [discards everything it stored](https://tanstack.com/query/latest/docs/framework/react/plugins/persistQueryClient) after `maxAge` (24 hours by default) or when `buster` changes. If unsent changes sit in the same store, a weekend offline or an app update deletes them silently.

## Rules for unsent changes

1. **Each change is data, not code**: what to do, to which record, with which values, and a format version (`Write` in `types.ts`). One function, `sendWrite`, can send any of them, so nothing has to be registered again after a restart.
2. **Sending twice is harmless.** IDs are made on the phone. An insert that arrives again is ignored, and database functions return the same result.
3. **Changes go one at a time, in the order they were made.** A list always reaches the server before its items.
4. **Retry only what can succeed later.** No signal or a server error: wait and retry, with growing gaps. Refused by a rule or invalid: set it aside with the input, tell the person, and carry on with the rest. A change the server fails on eight times in a row is set aside too, so it can't block the others.
5. **Photos are files on the phone** until uploaded. The change holds the path. Order: `files` row, upload, then the record.
6. **Signing out with unsent changes** warns first. Signing out clears both stores, so the next person on the phone sees nothing.

## When two people edit at once

| Data | What happens |
| --- | --- |
| Shopping items, checklist ticks | Each item is its own row, and the last change wins |
| Money, bills, events, documents | If someone changed the record first, the app shows both versions and asks |

How the second one works: an update is sent with the `updated_at` the person saw, as `where id = ? and updated_at = ?`. If no row changes, someone else got there first, or the record is gone or no longer visible. Fetch it to find out which.

- Treat `updated_at` as opaque text. JavaScript dates drop the microseconds, and the comparison would then always fail.
- Two offline edits to the same record would conflict with each other. After the first succeeds, the next one uses the `updated_at` it returned.

## Other phones

Live messages tell a phone that a list changed, and it fetches again. Messages are missed while the app is in the background, so always fetch again when the app opens or reconnects. A fetched list replaces the saved one completely. That is how records that were deleted or made private disappear.

If a person has been removed from a space, delete that space's saved copy and its unsent changes, and say so.

## Safety on the phone

The sign-in session is kept in the phone's secure storage. The saved copy is protected by the phone's own encryption. Do not put secrets or document contents anywhere else.

## In the code

A module describes its table once and gets everything on this page with it:

```ts
// src/features/shopping/data.ts
export const lists = defineRecords('lists', { columns: ['name'], whenChangedByOthers: 'last-wins' });

const { rows, isLoading, isOffline, error, loadMore } = lists.useList(spaceId); // saved copy plus unsent changes
lists.create(spaceId, { name });    // shows at once, sent when there is a signal
lists.update(list, { name });       // pass the record as the person saw it
lists.remove(list);
```

- `whenChangedByOthers` picks the column of the table above: `'ask'` or `'last-wins'`.
- `useOutbox()` gives what is `waiting` and what has `failed`. A failed conflict holds both versions. Settle it with `retryFailed(actionId, { overwrite: true })` or `discardFailed(actionId)`.
- `callLater()` queues a database function, such as `tick_item`. Its last argument says what to show until it is sent.
- `npm run test:server` proves the sending rules above against the real local database.
- `ListsScreen` in `src/features/shopping` is the worked example of a screen.

Not built yet: the screen that shows failed changes, live updates, photos waiting for upload, and clearing a space the person was removed from.

## Must be tested

- A change made offline survives closing the app, and is sent once.
- It also survives 48 hours offline, and an app update.
- A request that succeeded but whose answer was lost does not create a second record.
- Two phones editing the same entry both see the conflict screen, never a silent overwrite.
- Signing out leaves nothing behind.
