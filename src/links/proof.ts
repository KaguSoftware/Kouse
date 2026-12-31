import type { Money } from '@/core/money';

/**
 * Documents uses Money: an official document is attached to the payment it proves.
 *
 * Add the search for payments to attach to here, built on what `@/features/money` exports.
 */
export type ProvenPayment = { entryId: string; title: string; paidOn: string; amount: Money };
