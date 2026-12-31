# Step 4: Calendar and reminders

Step done when: a reminder arrives once, on time, on both phones, including across a clock change.

### [ ] CAL-01 Calendar tables
- Needs: ACC-03, FND-11
- Build: `events` (time, zone, repeat rule, who it is for), `event_changes` (one moved or skipped date), `checklist_items`.
- Done when: access tests pass for every role (a child can see events).
- Status: built. Tick when the database check has passed on a pull request.

### [ ] CAL-02 Events and birthdays
- Needs: CAL-01, ACC-06, FND-07
- Build: add, edit and delete; repeat; move or skip one date; a month view and an upcoming list.
- Done when: an appointment keeps its local time when the phone changes time zone, and a birthday never shifts a day.

### [ ] CAL-03 Checklists
- Needs: CAL-02
- Build: a list of things to bring on an event, ticked like a shopping item.
- Done when: two people can tick different items at once, also offline.

### [ ] CAL-04 Bills in the calendar
- Needs: CAL-02, MON-03
- Build: due dates come through the named "due dates" link, not by reading Money's tables.
- Done when: paying or moving a bill updates the calendar, and private bills show only to their owner.

### [ ] CAL-05 Push setup [owner]
- Needs: FND-10
- Build: register each phone for Expo push notifications, asking permission when the first reminder is set. Needs the Apple and Android push credentials.
- Done when: a test message reaches a real iPhone and Android phone, and a phone that signed out stops receiving.

### [ ] CAL-06 Send reminders from the server
- Needs: CAL-02, CAL-05
- Build: a timer runs every minute and sends what is due from `reminders`, logging each send per device. Private items show only "You have a reminder".
- Done when: a reminder arrives once even if the timer runs twice or a send is retried; moving the event moves the reminder; a test covers a daylight saving change.

### [ ] CAL-07 Bill reminders
- Needs: CAL-04, CAL-06
- Build: reminders before a bill is due.
- Done when: a paid date sends no reminder.
