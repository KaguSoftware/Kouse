import { useColorScheme } from 'react-native';

const colors = {
  light: { text: '#0c1530', textSoft: '#4a5470', background: '#ffffff', card: '#eef2fc', line: '#cfd6e6', accent: '#c80d53', onAccent: '#ffffff' },
  dark: { text: '#eaf0ff', textSoft: '#aebadb', background: '#070f26', card: '#0f1c42', line: '#2b3963', accent: '#ff6fa3', onAccent: '#070f26' },
};

export type Colors = (typeof colors)['light'];

export const spacing = { xs: 4, s: 8, m: 16, l: 24, xl: 32 } as const;

export function useColors(): Colors {
  return colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
