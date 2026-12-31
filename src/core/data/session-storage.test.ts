import { sessionStorage } from './session-storage';

test('stores a login longer than one slot, replaces it with a shorter one, and removes it', async () => {
  const long = 'x'.repeat(5000);
  await sessionStorage.setItem('sb:token', long);
  expect(await sessionStorage.getItem('sb:token')).toBe(long);
  await sessionStorage.setItem('sb:token', 'short');
  expect(await sessionStorage.getItem('sb:token')).toBe('short');
  await sessionStorage.removeItem('sb:token');
  expect(await sessionStorage.getItem('sb:token')).toBeNull();
});
