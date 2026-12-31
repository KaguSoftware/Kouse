import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import { useColors } from './theme';

const variants = {
  title: { fontSize: 28, fontWeight: '700', lineHeight: 34 },
  heading: { fontSize: 18, fontWeight: '600', lineHeight: 24 },
  body: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
} as const;

type Props = NativeTextProps & { variant?: keyof typeof variants; soft?: boolean };

export function Text({ variant = 'body', soft = false, style, ...rest }: Props) {
  const colors = useColors();
  const isHeading = variant === 'title' || variant === 'heading';
  return (
    <NativeText
      accessibilityRole={isHeading ? 'header' : undefined}
      style={[variants[variant], { color: soft ? colors.textSoft : colors.text }, style]}
      {...rest}
    />
  );
}
