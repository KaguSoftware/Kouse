/**
 * The one place errors are reported from. No service is connected yet: call `setErrorReporter` once at startup
 * when one is chosen.
 *
 * A report has a fixed shape so amounts, names and file contents can't leak into it. Error messages are left out on
 * purpose, because they can quote what someone typed.
 */
export type ErrorReport = {
  where: string;
  name: string;
  code?: string;
  actionId?: string;
  stack?: string;
};

type Reporter = (report: ErrorReport) => void;

let reporter: Reporter = (report) => {
  if (__DEV__) console.warn('[error]', report.where, report.name, report.code ?? '', report.actionId ?? '');
};

export function setErrorReporter(next: Reporter) {
  reporter = next;
}

export function reportError(error: unknown, context: { where: string; actionId?: string }) {
  const isError = error instanceof Error;
  const code = isError && 'code' in error && typeof error.code === 'string' ? error.code : undefined;
  reporter({
    where: context.where,
    actionId: context.actionId,
    name: isError ? error.name : 'UnknownError',
    code,
    stack: isError ? framesOnly(error.stack) : undefined,
  });
}

/** The first lines of a stack repeat the message, so keep only the lines that name a place in the code. */
function framesOnly(stack: string | undefined) {
  return stack
    ?.split('\n')
    .filter((line) => /^\s*at \S|^[^\s@]*@\S+:\d+/.test(line))
    .join('\n');
}
