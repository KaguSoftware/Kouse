// Tests that talk to the local database. Plain Node, because the phone's version of `fetch` doesn't exist here.
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/*.server-test.ts'],
  transform: { '\\.ts$': ['babel-jest', { presets: ['babel-preset-expo'] }] },
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
};
