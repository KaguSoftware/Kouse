import { ESLint, type Linter } from 'eslint';

import config from '../eslint.config.js';

const root = `${__dirname}/..`;
const eslint = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: config as Linter.Config[] });
// Real files, because the borders depend on where a file is. Only their text is replaced.
const FROM = {
  app: 'src/app/(tabs)/index.tsx',
  core: 'src/core/money/index.ts',
  data: 'src/core/data/client.ts',
  money: 'src/features/money/texts.ts',
  calendar: 'src/features/calendar/texts.ts',
  documents: 'src/features/documents/texts.ts',
  shopping: 'src/features/shopping/texts.ts',
  dueDates: 'src/links/due-dates.ts',
};

async function brokenRules(from: keyof typeof FROM, target: string) {
  const [result] = await eslint.lintText(`import * as x from '${target}';\nexport default x;\n`, {
    filePath: `${root}/${FROM[from]}`,
  });
  return result?.messages.filter((m) => m.severity === 2).map((m) => m.ruleId) ?? [];
}

test.each([
  ['app', '@/features/money'],
  ['app', '@/core/ui'],
  ['money', '@/core/data'],
  ['money', './locales/en.json'],
  ['calendar', '@/links/due-dates'],
  ['calendar', '@/links/papers'],
  ['documents', '@/links/proof'],
  ['shopping', '@/links/receipt-total'],
  ['dueDates', '@/features/money'],
  ['data', '@supabase/supabase-js'],
] as const)('%s may import %s', async (from, target) => {
  expect(await brokenRules(from, target)).toEqual([]);
});

test.each([
  ['calendar', '@/features/money'],
  ['calendar', '../money/texts'],
  ['calendar', '@/links/proof'],
  ['money', '@/links/due-dates'],
  ['money', '@/core/data/client'],
  ['app', '@/features/money/texts'],
  ['core', '@/features/money'],
  ['core', '@/links/proof'],
  ['dueDates', '@/features/documents'],
  ['dueDates', '@/features/money/texts'],
] as const)('%s may not import %s', async (from, target) => {
  expect(await brokenRules(from, target)).toEqual(['boundaries/dependencies']);
});

test.each(['@supabase/supabase-js', 'expo-sqlite/kv-store'])('a feature may not import %s', async (target) => {
  expect(await brokenRules('money', target)).toEqual(['no-restricted-imports']);
});
