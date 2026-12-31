# Open questions

These five belong to the product owner. **None has been answered yet.** The working assumption lets building continue, and none of them blocks the design. Do not treat an assumption as a decision, and keep it easy to change.

When one is answered, write the answer and date here, move the reasoning to [decisions.md](decisions.md), and update the tasks listed in the [build plan](plan/README.md#open-questions).

## Q1. Turkey first, or everywhere?

- **Working assumption:** Turkish and English, with any currency.
- **What depends on it:** store countries, legal texts, receipt test set, tax wording.
- **Watch out:** if Turkey is first, a lawyer should check the data rules before real users join. Storing data abroad there usually needs a [standard contract reported to the regulator within five business days](https://chambers.com/practice-guides/guides/data-protection-privacy-2026/turkey/law-and-practice), and medical appointments can count as health data.

## Q2. How does it make money?

- **Working assumption:** one paid plan per space, bought through the app stores.
- **Built in now:** the plan is stored on the space and checked on the server, so prices and limits can change without an app update. The app cannot change it.
- **Still to decide:** the price, what is free, and whether launch is free.

## Q3. Do kids get logins?

- **Working assumption:** not at launch.
- **Built in now:** children are people in the home. A login can be added to the same person later. The child role exists and is tested.
- **Watch out:** children's accounts bring extra legal and app store rules. Check them before switching this on.

## Q4. What happens to shared records when someone deletes their account?

- **Working assumption:** the person can first hand shared records to another owner. Everything else of theirs is then deleted.
- **Watch out:** [Apple requires deletion inside the app](https://developer.apple.com/support/offering-account-deletion-in-your-app), including content shared with others. Ask a lawyer how that fits with a bill the rest of the home still needs.
- **Not settled:** what happens when the person is the only owner, or skips the handover.

## Q5. Is it fine to send receipt photos to an AI service?

- **Working assumption:** yes, with a clear notice the first time, and typing by hand always available. Medical and identity documents are skipped unless the person asks.
- **What depends on it:** scanning, the privacy policy and the stores' data forms.
- **If the answer is no:** scanning becomes a photo with typed fields. Nothing else changes.
