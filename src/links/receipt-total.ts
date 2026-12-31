import type { Money } from '@/core/money';

/**
 * Shopping uses Money: a shop receipt becomes one expense.
 *
 * Saving happens in the `confirm_scan` database function, all of it or none. This file holds what the confirm
 * screen needs from Money, such as the expense categories to choose from.
 */
export type ReceiptTotal = { scanId: string; shop: string; boughtOn: string; total: Money };
