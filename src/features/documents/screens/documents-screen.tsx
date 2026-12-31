import { Message, Screen } from '@/core/ui';

import { useDocumentsTexts } from '../texts';

export function DocumentsScreen() {
  const t = useDocumentsTexts();
  return (
    <Screen title={t('title')}>
      <Message title={t('emptyTitle')} body={t('emptyBody')} />
    </Screen>
  );
}
