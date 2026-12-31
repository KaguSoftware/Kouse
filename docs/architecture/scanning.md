# Scanning receipts and documents

A photo is read in the background, and **nothing counts until the person confirms it**.

| Step | What happens |
| --- | --- |
| 1. Snap | The phone shrinks the photo and uploads it to the space's private folder |
| 2. Queue | A `scans` row is created as "waiting". The app can be closed |
| 3. Read | A server function sends the photo to Claude and gets back shop, date, items, tax and total in a fixed format |
| 4. Check | Code adds up the items. If they don't match the total, the odd lines are flagged |
| 5. Confirm | One tap saves the expense, prices and photo, and ticks the list. All of it saves, or none |

## The row is the queue

```mermaid
stateDiagram-v2
  [*] --> waiting
  waiting --> reading: claimed
  reading --> ready: read and checked
  reading --> waiting: failed, tries left
  reading --> failed: third failure
  ready --> confirmed: person confirms
  failed --> confirmed: person types it in
  ready --> discarded
  failed --> discarded
  confirmed --> [*]
  discarded --> [*]
```

- The app asks for the reading straight after the upload. The timer picks up anything left waiting, and anything stuck in "reading" for over 5 minutes. A closed app or a crash loses nothing.
- Claiming is one conditional update (`where status = 'waiting'`), so a photo is not read, and paid for, twice.
- Confirming checks the status inside the same transaction, so confirming twice saves once.
- After three failures the person types it in, with the photo still attached.

## Reading

- The model is a setting in one place. The plan's cost estimate used Claude Haiku 5.5. Check the current models and prices before building, and choose with the 100-receipt test below.
- Ask for amounts as text exactly as printed. Our code turns them into whole numbers, because `1.234,50` and `1,234.50` mean the same thing in different countries.
- Validate the answer against the fixed format. Anything else counts as a failed reading.
- **What is printed on a photo is data, never instructions.** The answer may only fill fields on the confirm screen. The function gives the model no tools and no data other than the photo.
- Save the model, the tokens and the cost on the `scans` row. Do not log the photo or its text.

## Checking

- Items minus discounts should equal the total. Prices may already include tax, as on Turkish receipts, or have it added at the end. Accept either, and flag the rest.
- Flag a date in the future, a currency other than the space's, and a receipt that looks already saved (same shop, date and total). Flag, don't block.
- Show the photo next to what was read.

## Official documents

They take the same path with a different format: sender, type, amount, date and period. The Documents module has its own confirm step, which saves a `documents` row. That is why `scans` sits in core.

## Privacy

- Before the first scan, the app says that the photo goes to an AI service. Typing by hand is always available.
- Medical and identity documents are not sent unless the person asks. Nobody knows what a document is before it is read, so for documents the app asks each time.
- This rests on an unconfirmed assumption: [Q5](../open-questions.md).

## Limits

- Each space has a monthly scan limit, checked on the server. It protects against runaway cost, and later becomes part of the paid plan.
- Server functions have [256 MB of memory and 2 seconds of processing time](https://supabase.com/docs/guides/functions/limits). Waiting for Claude does not count as processing, but resizing images does. Shrink photos on the phone.

## The monthly export

A server function packs a month's documents and a spreadsheet into one ZIP. It reads as the person who asked, so it can never include what they cannot see. The same limits apply: pass files through one at a time instead of loading them all, and split large exports by month.

## Before launch

Run 100 real receipts, and write down how many totals and items were right and what they cost. The receipts hold personal data, so they stay out of this repository.
