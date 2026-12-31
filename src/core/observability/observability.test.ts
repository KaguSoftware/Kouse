import { type ErrorReport, reportError, setErrorReporter } from '.';

test('a report never carries the error message, not even through the stack', () => {
  const reports: ErrorReport[] = [];
  setErrorReporter((report) => reports.push(report));
  reportError(new Error('Rent 25.000 TL\nto Ayşe'), { where: 'test', actionId: 'a' });
  expect(reports[0]).toMatchObject({ where: 'test', actionId: 'a', name: 'Error' });
  expect(reports[0]?.stack).toContain('observability.test');
  expect(JSON.stringify(reports)).not.toMatch(/Rent|Ayşe/);
});
