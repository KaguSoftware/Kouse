import type { Money } from '@/core/money';

/**
 * Calendar uses Money: a bill's due date shows in the calendar.
 *
 * Add `useDueDates(spaceId, from, to)` here, built on what `@/features/money` exports.
 */
export type DueDate = {
  billId: string;
  name: string;
  /** A plain date, such as 2027-01-31. */
  dueOn: string;
  amount: Money;
  isPaid: boolean;
};
