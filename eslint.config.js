const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');
const boundaries = require('eslint-plugin-boundaries');

// The four places where features meet. `user` may import the link; the link may import `provider`.
// They only point one way, so features can never depend on each other in a circle.
const LINKS = {
  'due-dates': { user: 'calendar', provider: 'money' },
  papers: { user: 'calendar', provider: 'documents' },
  proof: { user: 'documents', provider: 'money' },
  'receipt-total': { user: 'shopping', provider: 'money' },
};

const element = (type, extra = {}) => ({ element: { type, ...extra } });
// A feature or a core part is used through its index.ts only.
const publicDoor = { fileInternalPath: 'index.ts' };

const linkPolicies = Object.entries(LINKS).flatMap(([name, { user, provider }]) => [
  {
    from: element('feature', { captured: { feature: user } }),
    allow: { to: element('links', { fileInternalPath: `${name}.ts` }) },
  },
  {
    from: element('links', { fileInternalPath: `${name}.ts` }),
    allow: { to: element('feature', { captured: { feature: provider }, ...publicDoor }) },
  },
]);

module.exports = defineConfig([
  { ignores: ['dist/', '.expo/', 'supabase/', 'node_modules/', 'expo-env.d.ts', 'src/core/data/database.types.ts'] },
  ...expo,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'core', pattern: 'src/core/*', capture: ['part'] },
        { type: 'feature', pattern: 'src/features/*', capture: ['feature'] },
        { type: 'links', pattern: 'src/links' },
      ],
      'import/resolver': { typescript: { project: './tsconfig.json' } },
    },
    rules: {
      'boundaries/no-unknown-files': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message:
            'This import crosses a module border. Features meet only through src/core and the four files in src/links, and are used through their index.ts.',
          policies: [
            { from: element('app'), allow: { to: [element('feature', publicDoor), element('core', publicDoor)] } },
            { from: element('feature'), allow: { to: element('core', publicDoor) } },
            { from: element('links'), allow: { to: element('core', publicDoor) } },
            { from: element('core'), allow: { to: element('core', publicDoor) } },
            ...linkPolicies,
          ],
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: ['@supabase/supabase-js', '@tanstack/react-query', 'expo-sqlite', 'expo-sqlite/kv-store', 'expo-secure-store'].map(
            (name) => ({ name, message: 'Only src/core/data talks to the database and phone storage. Use defineRecords from @/core/data.' }),
          ),
        },
      ],
      'react/jsx-no-literals': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': 'error',
      'no-empty': 'error',
      'import/no-named-as-default-member': 'off',
    },
  },
  { files: ['src/core/data/**'], rules: { 'no-restricted-imports': 'off' } },
  { files: ['src/core/observability/**'], rules: { 'no-console': 'off' } },
  { files: ['jest.setup.ts', '**/*.test.{ts,tsx}'], rules: { '@typescript-eslint/no-require-imports': 'off', 'react/jsx-no-literals': 'off', 'no-restricted-imports': 'off' } },
]);
