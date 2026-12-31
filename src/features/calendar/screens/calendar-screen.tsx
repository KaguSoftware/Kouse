import { Message, Screen } from '@/core/ui';

import { useCalendarTexts } from '../texts';

export function CalendarScreen() {
  const t = useCalendarTexts();
  return (
    <Screen title={t('title')}>
      <Message title={t('emptyTitle')} body={t('emptyBody')} />
    </Screen>
  );
}
