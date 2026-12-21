import { describe, expect, it, vi } from 'vitest';
import { createMonitor } from '../../src/lib/monitoring';

describe('monitoring', () => {
  it('is a no-op without an endpoint', () => {
    const send = vi.fn();
    const m = createMonitor({ send });
    m.trackEvent('call_tap');
    m.reportError(new Error('x'));
    expect(send).not.toHaveBeenCalled();
  });

  it('only logs in dev', () => {
    const log = vi.fn();
    createMonitor({ dev: true, log }).trackEvent('call_tap');
    createMonitor({ dev: false, log }).trackEvent('call_tap');
    expect(log).toHaveBeenCalledTimes(1);
  });

  it('sends events and errors when an endpoint is set', () => {
    const send = vi.fn();
    const m = createMonitor({ endpoint: 'https://mon.example', send });
    m.trackEvent('form_start', { a: 1 });
    m.reportError('boom', { where: 'test' });
    expect(send).toHaveBeenCalledTimes(2);
    expect(JSON.parse(send.mock.calls[0][1])).toMatchObject({ kind: 'event', name: 'form_start' });
    expect(JSON.parse(send.mock.calls[1][1])).toMatchObject({ kind: 'error', message: 'boom' });
  });

  it('never throws if sending fails', () => {
    const m = createMonitor({
      endpoint: 'https://mon.example',
      send: () => {
        throw new Error('net');
      },
    });
    expect(() => m.trackEvent('x')).not.toThrow();
  });
});
