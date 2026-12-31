# Step 5: Shopping and scanning

Step done when: scanning is checked on 100 real receipts, and lists survive airplane mode.

### [ ] SHP-01 Shopping tables and lists
- Needs: ACC-03, FND-07
- Build: `lists` and `list_items`, one row per item. Add, tick, rename, remove.
- Done when: access tests pass for every role (a child can see and tick).
- Status: the tables, `tick_item` and their access tests are built.

### [ ] SHP-02 Live and offline
- Needs: SHP-01
- Assumes: S4
- Build: others' changes appear live; ticking works with no signal and sends itself later.
- Done when: two phones in airplane mode tick different items, reconnect, and both end up with all ticks and no duplicates.

### [ ] SHP-03 Test set of receipts [owner]
- Needs: nothing (start collecting during step 3)
- Build: 100 real receipts from the shops users actually use, with the correct values written down. They hold personal data, so keep them out of the repository.
- Done when: the set and its answers are available to whoever builds SHP-05.

### [ ] SHP-04 Capture and queue
- Needs: ACC-03, DOC-01
- Build: take a photo, shrink it, store it privately, create a `scans` row as "waiting". The row is the queue.
- Done when: the app can be closed right after the photo and the scan is not lost or doubled.

### [ ] SHP-05 Read the receipt
- Needs: SHP-04, SHP-03, FND-09
- Assumes: Q2, Q5
- Build: a server function sends the photo to Claude and gets shop, date, items, tax and total in a fixed format; up to three retries by timer; a per-space scan limit; the cost of each scan logged. The API key stays on the server. Check the current Claude model list and prices; the plan's estimate used Claude Haiku 5.5.
- Done when: accuracy and cost over the 100 receipts are written down and the owner accepts them; a failed scan offers typing by hand with the photo attached.

### [ ] SHP-06 First-time notice
- Needs: SHP-04
- Assumes: Q5
- Build: before the first scan, say the photo is sent to an AI service, with typing by hand as the other choice.
- Done when: nothing is sent until the person agrees.

### [ ] SHP-07 Check and confirm
- Needs: SHP-05, SHP-06, MON-02, SHP-01
- Assumes: S3
- Build: show what was read, flag lines that do not add up to the total, allow edits. One database function saves the expense, `purchases` and the photo link, and ticks the list.
- Done when: everything saves or nothing does, and confirming twice saves once.

### [ ] SHP-08 Price history
- Needs: SHP-07
- Build: for an item, what was paid before, where and when.
- Done when: history comes from `purchases` only and follows the same access rules.

### [ ] SHP-09 Read official documents
- Needs: SHP-05, SHP-06, DOC-01
- Assumes: Q5
- Build: the same queue with a document format (sender, type, amount, date, period) that pre-fills the fields for the person to confirm.
- Done when: nothing is saved without confirmation, and medical and identity documents are not sent unless the person asks. Because the type is unknown before reading, this means asking before each send rather than sending automatically.
