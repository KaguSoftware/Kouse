import { globSync, readFileSync } from 'node:fs';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as Record<string, string>;
const placeholders = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort();

const english = globSync('src/**/locales/en.json');

test('finds the text files', () => expect(english.length).toBeGreaterThan(4));

test.each(english)('%s has a complete Turkish version', (path) => {
  const en = read(path);
  const tr = read(path.replace('en.json', 'tr.json'));
  expect(Object.keys(tr).sort()).toEqual(Object.keys(en).sort());
  for (const [key, text] of Object.entries(en)) {
    expect(tr[key]?.trim()).toBeTruthy();
    expect(placeholders(tr[key] ?? '')).toEqual(placeholders(text));
  }
});
