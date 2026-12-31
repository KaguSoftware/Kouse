import { NativeTabs } from 'expo-router/native-tabs';

import { useAppTexts } from '@/core/i18n';
import { useColors } from '@/core/ui';
import { useCalendarTexts } from '@/features/calendar';
import { useDocumentsTexts } from '@/features/documents';
import { useMoneyTexts } from '@/features/money';
import { useShoppingTexts } from '@/features/shopping';

const { Icon, Label } = NativeTabs.Trigger;

export default function TabsLayout() {
  const colors = useColors();
  const app = useAppTexts();
  const money = useMoneyTexts();
  const calendar = useCalendarTexts();
  const shopping = useShoppingTexts();
  const documents = useDocumentsTexts();

  return (
    <NativeTabs backgroundColor={colors.background} indicatorColor={colors.card} tintColor={colors.accent}>
      <NativeTabs.Trigger name="index">
        <Label>{app('home')}</Label>
        <Icon sf="house" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="money">
        <Label>{money('title')}</Label>
        <Icon sf="creditcard" md="payments" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="calendar">
        <Label>{calendar('title')}</Label>
        <Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="shopping">
        <Label>{shopping('title')}</Label>
        <Icon sf="cart" md="shopping_cart" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="documents">
        <Label>{documents('title')}</Label>
        <Icon sf="doc.text" md="description" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
