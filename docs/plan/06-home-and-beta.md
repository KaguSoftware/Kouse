# Step 6: Home screen and beta

Step done when: backups have been restored once for real, files included.

### [ ] BETA-01 Home screen
- Needs: MON-03, CAL-04, SHP-01
- Build: the week at a glance for the current home: bills due, events, open shopping items. It reads through each module's public functions.
- Done when: it loads from the saved copy with no signal and shows nothing the person cannot see elsewhere.

### [ ] BETA-02 Backups that restore [owner]
- Needs: DOC-01, FND-09
- Assumes: S5
- Build: database backups, plus a nightly copy of uploaded files to another place, with an alert when either fails.
- Done when: database and files have been restored into an empty project and a restored document opens. The steps are written down.

### [ ] BETA-03 Paid hosting before outside users [owner]
- Needs: FND-09
- Assumes: S2
- Build: move the live project to Supabase Pro before the first family outside the team. The free plan has no backups and pauses after a week without use.
- Done when: the live project is on a paid plan with backups on.

### [ ] BETA-04 Privacy and legal [owner]
- Needs: ACC-08
- Assumes: Q1
- Build: privacy policy, terms, the stores' data safety forms, and a legal check of where data is stored (see Q1).
- Done when: both stores' forms are filled in from what the app really does.

### [ ] BETA-05 A few real families
- Needs: BETA-01, BETA-02, BETA-03, BETA-04, ACC-08, CAL-06, SHP-07
- Build: test builds through TestFlight and a Google Play test track, a way to send feedback, and watching errors, slow queries and scan costs.
- Done when: a few families have used it for some weeks and the serious problems are fixed.

### [ ] BETA-06 Store release [owner]
- Needs: BETA-05, BETA-07
- Build: store listings, screenshots, review. A new personal Google Play account must first run a closed test with at least 12 testers for 14 days in a row, so start early. Check the [current rule](https://support.google.com/googleplay/android-developer/answer/14151465).
- Done when: the app can be installed from the App Store and Google Play.

### [ ] BETA-07 Plans and payments [owner]
- Needs: ACC-02
- Assumes: Q2
- Build: first the owner decides whether launch is free. If it is paid: in-app purchase through both stores, the plan stored on the space and set only by the server.
- Done when: either "free at launch" is written here, or a test purchase and a cancellation change the space's plan correctly.
