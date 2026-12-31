# Reminders and dates

Repeating dates and time zones are where calendar apps break. All date logic lives in one place, `src/core/dates`, as plain TypeScript with no React or phone code, so the app and the server functions run the same code. Never write a second version in SQL or in a screen.

## Three kinds of date

| Kind | Example | Stored as |
| --- | --- | --- |
| Plain date | Birthday, bill due date | A date. No time, no zone |
| Local time | Dentist at 14:30 | Local date and time, plus a zone name such as `Europe/Istanbul` |
| Moment | "Created at", "next time to send" | `timestamptz` |

- A dentist visit keeps its local time and zone, so it doesn't shift when someone travels.
- Never turn a plain date into a moment to compare or show it. That is how birthdays move a day.
- "Today" and "this month" use the space's time zone, not the phone's or the server's.

## Repeats

Store the rule, not copies: "monthly on the 31st", from a start date, with an optional end. A row is saved only when one date is paid, moved or skipped (`entries`, `bill_changes`, `event_changes`).

| Case | Result |
| --- | --- |
| Monthly on the 31st, in a shorter month | The last day of that month. The next month goes back to the 31st |
| 29 February, in a normal year | 28 February |
| A time skipped when clocks go forward | The same distance after the change (02:30 becomes 03:30) |
| A time that happens twice when clocks go back | The first one |
| One date is moved | It is still identified by its original date, so it can be moved again |
| "This and all later dates" | End the old rule the day before and start a new one. The past stays as it was |

Always work out dates for a limited period, such as one month. Always count from the start date, not from the previous date, or the 31st becomes the 28th for good after February.

## Reminders

Reminders are sent by the server, not scheduled on the phone. If someone moves the appointment, everyone's reminder moves too.

```mermaid
flowchart LR
  A["Event or bill changes"] --> B["Its reminders are marked to be recalculated"]
  B --> C["Timer, every minute"]
  C --> D["Work out next time to send"]
  D --> E["Claim what is due"]
  E --> F["Send through Expo"]
  F --> G["Check delivery later"]
```

1. **Recalculate.** Saving an event or bill marks its reminders. The next timer run works out the new time with the shared date code.
2. **Claim.** A due reminder gets one `reminder_deliveries` row per phone, unique on reminder, date and phone. The claim uses `for update skip locked`, so two runs at once cannot take the same one.
3. **Check.** Just before sending: is the person still in the space and allowed to see the record? Has the bill been paid, or the date skipped?
4. **Send**, up to 100 messages per request, and save the ticket.
5. **Follow up.** About 15 minutes later, ask Expo what happened. Stop using a phone's address when Expo says `DeviceNotRegistered`. ([Expo's rules](https://docs.expo.dev/push-notifications/sending-notifications/))

**Once, or at least once?** A row stuck in "sending" for 5 minutes is tried again, up to three times. If the server fails between sending and noting it, a person could get the message twice. That is rare, and better than missing a visa interview. Use Expo's `collapseId` and `tag` with the delivery's ID, so that the phone replaces the first message where it can.

**Late reminders.** If the timer was down, send what is still useful and drop reminders whose event has already ended.

**All-day items** (birthdays, bills) remind at 09:00 in the space's time zone, unless the person picks another time.

**Private items** say only "You have a reminder". The same goes for medical-looking or money details: the message never holds an amount.

**The timer** is `pg_cron`. It calls the server function with the secret key, kept in Supabase Vault ([how to](https://supabase.com/docs/guides/functions/schedule-functions)).

## Must be tested

- Every row of the repeats table above.
- A weekly event in a zone that changes its clocks, across both changes. Turkey does not change its clocks, so test with another zone such as `Europe/Berlin`.
- The phone in a different zone from the space.
- The timer running twice at once, and stopping in the middle.
- An event moved after its reminder was calculated.
