/**
 * Monitoring hooks. Placeholders only: no vendor SDKs.
 * Without PUBLIC_MONITORING_ENDPOINT these do nothing (console.debug in dev).
 */
export type EventProps = Record<string, string | number | boolean | undefined>;

export interface MonitorOptions {
  endpoint?: string;
  dev?: boolean;
  send?: (url: string, body: string) => void;
  log?: (...args: unknown[]) => void;
}

function defaultSend(url: string, body: string) {
  // text/plain keeps this a "simple" request, so no CORS preflight.
  if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
    navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }));
  } else if (typeof fetch !== 'undefined') {
    void fetch(url, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {});
  }
}

export function createMonitor({
  endpoint,
  dev = false,
  send = defaultSend,
  log = console.debug,
}: MonitorOptions = {}) {
  const emit = (kind: 'event' | 'error', data: Record<string, unknown>) => {
    if (dev) log(`[monitoring:${kind}]`, data);
    if (!endpoint) return;
    try {
      send(endpoint, JSON.stringify({ kind, ...data, at: new Date().toISOString() }));
    } catch {
      // Monitoring must never break the page.
    }
  };
  return {
    trackEvent(name: string, props: EventProps = {}) {
      emit('event', { name, props });
    },
    reportError(error: unknown, context: EventProps = {}) {
      const e = error instanceof Error ? error : new Error(String(error));
      emit('error', { message: e.message, context });
    },
  };
}

const monitor = createMonitor({
  endpoint: import.meta.env?.PUBLIC_MONITORING_ENDPOINT || undefined,
  dev: import.meta.env?.DEV ?? false,
});

export const trackEvent = monitor.trackEvent;
export const reportError = monitor.reportError;
