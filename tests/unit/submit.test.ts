import { describe, expect, it, vi } from 'vitest';
import { submitQuote } from '../../src/components/form/submit';
import { buildPayload, emptyValues } from '../../src/components/form/validate';

const payload = buildPayload({
  ...emptyValues(),
  projectType: 'Artificial turf',
  name: 'Sam',
  phone: '6175550123',
  town: 'Reading',
});

describe('submitQuote', () => {
  it('stub mode logs the payload and does not call fetch', async () => {
    const log = vi.fn();
    const fetchImpl = vi.fn();
    const res = await submitQuote(payload, { log, fetchImpl: fetchImpl as never });
    expect(res.mode).toBe('stub');
    expect(log).toHaveBeenCalled();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('posts JSON to the endpoint when set', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    const res = await submitQuote(payload, {
      endpoint: 'https://n8n.example/hook',
      fetchImpl: fetchImpl as never,
    });
    expect(res.mode).toBe('live');
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://n8n.example/hook');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body).town).toBe('Reading');
  });

  it('throws on a non-2xx response', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    await expect(
      submitQuote(payload, { endpoint: 'https://x', fetchImpl: fetchImpl as never }),
    ).rejects.toThrow('500');
  });
});
