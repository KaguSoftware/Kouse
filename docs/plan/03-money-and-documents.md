# Step 3: Money and documents

Step done when: a bill can be found and sent in two taps.

### [ ] MON-01 Money tables
- Needs: ACC-03
- Build: `bills` (what repeats, stored as a rule), `entries` (real money in or out, who paid), `categories` (per space, with a starting set in both languages).
- Done when: access tests pass for every role (children see no money) and amounts are whole numbers with a currency.
- Status: tables and access tests are built. The starting set of categories is not.

### [ ] MON-02 Add and edit entries
- Needs: MON-01, ACC-06, FND-06, FND-07
- Build: money in and out, category, payer, private or shared, a list that loads a page at a time.
- Done when: an entry added offline appears once after reconnecting; if someone else changed it first, both versions are shown instead of one overwriting the other.

### [ ] MON-03 Repeating bills
- Needs: MON-02, FND-11
- Build: create rent, salary, tax and similar; list upcoming dates worked out from the rule. A row is saved only when one date is paid, moved or skipped.
- Done when: paying, moving and skipping one date leaves the others unchanged, and "monthly on the 31st" is right in February.

### [ ] MON-04 Mark a bill paid
- Needs: MON-03
- Assumes: S3
- Build: one database function that records the entry and settles that date.
- Done when: two people paying the same date at once produce one entry.
- Status: no function was needed: a unique index allows one live entry per bill date. The app side is not built.

### [ ] MON-05 Monthly totals
- Needs: MON-02
- Build: in, out and by category, one total per currency; any converted figure shows its rate and date.
- Done when: a member never sees a total that includes another member's private entries, and the screen says "shared entries only".

### [ ] DOC-01 Upload a document
- Needs: ACC-03, ACC-06, FND-07
- Build: `documents` table (type, sender, date, period, amount, linked file and payment); photo or PDF upload into the space's private folder, photos shrunk first; fields typed by hand.
- Done when: an upload interrupted by lost signal finishes later without duplicates, and another home cannot open the file even with its address.
- Status: the table, the file storage and their access rules are built. The app side is not.

### [ ] DOC-02 Recent and search
- Needs: DOC-01
- Build: the tab opens on recent files; search over sender, type, period and amount in Turkish and English.
- Done when: Turkish letters match as a user expects (İ/i, I/ı, ş, ğ) and private documents never show in others' results.

### [ ] DOC-03 Open and send
- Needs: DOC-02
- Build: tap to open, tap to send through the phone's share sheet.
- Done when: from the Documents tab, a recent bill is opened and sent in two taps on both iPhone and Android.

### [ ] DOC-04 Attach proof to a payment
- Needs: DOC-01, MON-02
- Build: link a document to an entry from either side, through the named link, not by one module reading the other's tables.
- Done when: the entry opens its document and the document shows its payment.

### [ ] DOC-05 A month for the accountant
- Needs: DOC-02, DOC-04
- Build: a server function packs the chosen files and a spreadsheet into one ZIP, split by month if large.
- Done when: the ZIP opens on a computer, matches the chosen files, contains nothing the sender cannot see, and a month with 100 files stays within the function limits.

The build order does not place the ZIP export in a step. It is put here because it only needs step 3 work, and it can move later without blocking anything.
