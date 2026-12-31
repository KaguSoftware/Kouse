import { StyleSheet, View } from 'react-native';

import { Button } from './button';
import { Text } from './text';
import { spacing } from './theme';

type Props = { title: string; body?: string; action?: { label: string; onPress: () => void } };

/** Fills the space when there is nothing to show: an empty list, an error, a part that isn't built yet. */
export function Message({ title, body, action }: Props) {
  return (
    <View style={styles.box}>
      <Text variant="heading" style={styles.text}>
        {title}
      </Text>
      {body ? (
        <Text soft style={styles.text}>
          {body}
        </Text>
      ) : null}
      {action ? <Button {...action} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.s, padding: spacing.l },
  text: { textAlign: 'center' },
});
