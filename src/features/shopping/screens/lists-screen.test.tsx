import { fireEvent, render, screen } from '@testing-library/react-native';

import { DataProvider } from '@/core/data';

import { ListsScreen } from './lists-screen';

// The saved copy sets timers that last for days.
beforeEach(() => jest.useFakeTimers());

test('a new list shows at once and is marked as waiting, without a server', async () => {
  await render(
    <DataProvider>
      <ListsScreen spaceId="home" />
    </DataProvider>,
  );
  await fireEvent.press(await screen.findByRole('button', { name: 'New list' }));
  expect(await screen.findByText('1 change is waiting to be sent')).toBeTruthy();
  expect(screen.getAllByText('New list')).toHaveLength(2);
});

test('says so when no home is chosen', async () => {
  await render(<ListsScreen spaceId={null} />);
  expect(screen.getByText('No home chosen')).toBeTruthy();
});
