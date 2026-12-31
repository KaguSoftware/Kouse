import { Message, Screen } from '@/core/ui';

import { useMoneyTexts } from '../texts';

export function MoneyScreen() {
  const t = useMoneyTexts();
  return (
    <Screen title={t('title')}>
      <Message title={t('emptyTitle')} body={t('emptyBody')} />
    </Screen>
  );
}
