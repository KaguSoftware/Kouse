import { execFileSync } from 'node:child_process';

// The repository is public, and the app is on people's phones. Neither may hold a key that opens the database.
const SECRETS = 'sb_secret_[A-Za-z0-9_-]{10,}|sk-ant-[A-Za-z0-9_-]{10,}|service_role.{0,20}eyJ|BEGIN [A-Z ]*PRIVATE KEY';

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);

test('no secret key in any file', () => {
  let found: string[] = [];
  try {
    found = git('grep', '--untracked', '-lE', SECRETS, '--', '.', ':!tests/secrets.test.ts');
  } catch (error) {
    // git grep ends with 1 when it finds nothing.
    if ((error as { status?: number }).status !== 1) throw error;
  }
  expect(found).toEqual([]);
});

test('no environment file with real values is in the repository', () => {
  expect(git('ls-files').filter((path) => /(^|\/)\.env/.test(path) && !path.endsWith('.example'))).toEqual([]);
});
