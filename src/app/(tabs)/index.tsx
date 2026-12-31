import { useAppTexts } from '@/core/i18n';
import { Message, Screen } from '@/core/ui';

export default function HomeRoute() {
  const t = useAppTexts();
  return (
    <Screen title={t('home')}>
      <Message title={t('homeEmptyTitle')} body={t('homeEmptyBody')} />
    </Screen>
  );
}
