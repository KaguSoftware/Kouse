import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from './text';
import { spacing, useColors } from './theme';

/** The frame of every tab. It does not scroll: put a list inside it. */
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  const colors = useColors();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text variant="title" style={styles.title}>
        {title}
      </Text>
      <View style={styles.content}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { paddingHorizontal: spacing.m, paddingVertical: spacing.s },
  content: { flex: 1, paddingHorizontal: spacing.m },
});
