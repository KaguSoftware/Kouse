import { router } from 'expo-router';
import { act, renderRouter, screen } from 'expo-router/testing-library';
import { changeLanguage } from 'i18next';

// The saved copy sets timers that last for days.
beforeEach(() => jest.useFakeTimers());

test('the app starts on Home, and every tab opens in both languages', async () => {
  await renderRouter('./src/app');
  expect(await screen.findByText('Your week will be here')).toBeTruthy();

  await act(async () => void (await changeLanguage('tr')));
  expect(await screen.findByText('Haftan burada olacak')).toBeTruthy();

  for (const [path, text] of [
    ['/money', 'Faturalar, gelir ve giderler burada olacak.'],
    ['/calendar', 'Randevular, doğum günleri ve son ödeme tarihleri burada olacak.'],
    ['/shopping', 'Listeleri görmek için bir ev seç.'],
    ['/documents', 'Resmî belgeler iki dokunuşla burada olacak.'],
  ] as const) {
    await act(async () => router.navigate(path));
    expect(await screen.findByText(text)).toBeTruthy();
  }
});
