import { FlatList, StyleSheet, View } from 'react-native';

import { useOutbox } from '@/core/data';
import { Button, Message, Screen, spacing, Text, useColors } from '@/core/ui';

import { lists } from '../data';
import { useShoppingTexts } from '../texts';

/**
 * The worked example of a screen that reads and saves: it handles loading, empty, offline and failed, loads a page at
 * a time, and works without a signal. Copy its shape for other lists.
 */
export function ListsScreen({ spaceId }: { spaceId: string | null }) {
  const t = useShoppingTexts();
  return (
    <Screen title={t('title')}>
      {spaceId ? <Lists spaceId={spaceId} /> : <Message title={t('noSpaceTitle')} body={t('noSpaceBody')} />}
    </Screen>
  );
}

function Lists({ spaceId }: { spaceId: string }) {
  const t = useShoppingTexts();
  const colors = useColors();
  const { rows, isLoading, isOffline, error, loadMore, refresh } = lists.useList(spaceId);
  const waiting = useOutbox().waiting.length;

  const placeholder = isLoading ? undefined : isOffline ? (
    <Message title={t('offlineTitle')} body={t('offlineBody')} />
  ) : error ? (
    <Message title={t('errorTitle')} action={{ label: t('retry'), onPress: refresh }} />
  ) : (
    <Message title={t('emptyTitle')} body={t('emptyBody')} />
  );

  return (
    <View style={styles.fill}>
      {waiting > 0 ? (
        <Text variant="small" soft>
          {t('waiting', { count: waiting })}
        </Text>
      ) : null}
      <FlatList
        data={rows}
        keyExtractor={(list) => list.id}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.line }]}>
            <Text>{item.name}</Text>
          </View>
        )}
        contentContainerStyle={rows.length === 0 && styles.fillEmpty}
        ListEmptyComponent={placeholder}
        onEndReached={loadMore}
        onRefresh={refresh}
        refreshing={isLoading}
      />
      <Button label={t('newList')} onPress={() => lists.create(spaceId, { name: t('newList') })} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, paddingBottom: spacing.m },
  fillEmpty: { flexGrow: 1 },
  row: { minHeight: 48, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
});
