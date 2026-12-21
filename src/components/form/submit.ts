import type { QuotePayload } from './validate';

export interface SubmitOptions {
  /** PUBLIC_QUOTE_ENDPOINT (an n8n webhook). Unset means stub mode. */
  endpoint?: string;
  fetchImpl?: typeof fetch;
  log?: (...args: unknown[]) => void;
}

/** POST the quote as JSON. Stub mode (no endpoint) logs to the console and succeeds. */
export async function submitQuote(
  payload: QuotePayload,
  { endpoint, fetchImpl = fetch, log = console.log }: SubmitOptions = {},
): Promise<{ mode: 'stub' | 'live' }> {
  if (!endpoint) {
    log('[quote form: stub mode] payload', payload);
    return { mode: 'stub' };
  }
  const res = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Quote endpoint responded ${res.status}`);
  return { mode: 'live' };
}
