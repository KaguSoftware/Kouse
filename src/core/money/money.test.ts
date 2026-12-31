import { addMoney, formatMoney, money, parseMoney, totalsByCurrency } from '.';

test('adds exactly, where decimals would drift', () => {
  expect(addMoney(money(10, 'TRY'), money(20, 'TRY'))).toEqual({ amount: 30, currency: 'TRY' });
});

test('refuses fractions and mixed currencies', () => {
  expect(() => money(10.5, 'TRY')).toThrow(RangeError);
  expect(() => addMoney(money(1, 'TRY'), money(1, 'EUR'))).toThrow(RangeError);
});

test('keeps one total per currency', () => {
  expect(totalsByCurrency([money(100, 'TRY'), money(5, 'EUR'), money(50, 'TRY')])).toEqual([
    { amount: 150, currency: 'TRY' },
    { amount: 5, currency: 'EUR' },
  ]);
});

test('formats in both languages and for currencies without two decimals', () => {
  expect(formatMoney(money(125050, 'TRY'), 'tr')).toBe('₺1.250,50');
  expect(formatMoney(money(125050, 'EUR'), 'en')).toBe('€1,250.50');
  expect(formatMoney(money(1250, 'JPY'), 'en')).toBe('¥1,250');
});

test.each([
  ['1.250,50', 'TRY', 'tr', 125050],
  ['1,250.50', 'EUR', 'en', 125050],
  ['1250,5', 'TRY', 'tr', 125050],
  ['0,07', 'TRY', 'tr', 7],
  ['1250', 'JPY', 'en', 1250],
  ['1.234', 'KWD', 'en', 1234],
])('reads %s %s in %s', (input, currency, language, amount) => {
  expect(parseMoney(input, currency, language)).toEqual({ amount, currency });
});

test.each([
  ['1.50', 'TRY', 'tr'],
  ['1,50', 'EUR', 'en'],
  ['1.255', 'EUR', 'en'],
  ['1.5', 'JPY', 'en'],
  ['-5', 'EUR', 'en'],
  ['', 'EUR', 'en'],
  ['abc', 'EUR', 'en'],
  ['99999999999999999', 'EUR', 'en'],
])('refuses to guess %s %s in %s', (input, currency, language) => {
  expect(parseMoney(input, currency, language)).toBeNull();
});
