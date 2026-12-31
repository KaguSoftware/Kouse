import type { AnyRow, FailedWrite } from './types';

export type DataErrorKind = 'offline' | FailedWrite['kind'];

/** The only error the data layer throws. `kind` says what to do about it. */
export class DataError extends Error {
  readonly name = 'DataError';

  constructor(
    readonly kind: DataErrorKind,
    readonly code?: string,
    readonly current: AnyRow | null = null,
  ) {
    super(code ? `${kind} (${code})` : kind);
  }
}

type Failure = { status: number; error: { code?: string } | null };

const LOGIN_EXPIRED = ['PGRST301', 'PGRST303'];

export function toDataError({ status, error }: Failure): DataError {
  const code = error?.code || undefined;
  if (status === 0) return new DataError('offline', code);
  if (status >= 500 || status === 429 || status === 408) return new DataError('server', code ?? String(status));
  // The login is renewed in the background, so trying again works.
  if (code && LOGIN_EXPIRED.includes(code)) return new DataError('server', code);
  if (status === 401 || status === 403 || code === '42501') return new DataError('denied', code);
  return new DataError('invalid', code);
}
