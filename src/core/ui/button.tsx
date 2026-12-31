import { Pressable, StyleSheet } from 'react-native';

import { Text } from './text';
import { spacing, useColors } from './theme';

export function Button({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: colors.accent, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }]}>
      <Text variant="heading" style={{ color: colors.onAccent }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 48 is the smallest size that is comfortable to tap on both platforms.
  button: { minHeight: 48, paddingHorizontal: spacing.l, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
