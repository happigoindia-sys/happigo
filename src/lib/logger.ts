export function logInfo(event: string, meta?: Record<string, unknown>) {
  console.info(JSON.stringify({ level: "info", event, ...meta, ts: new Date().toISOString() }));
}

export function logError(event: string, error: unknown, meta?: Record<string, unknown>) {
  const message = error instanceof Error ? error.message : "unknown";
  console.error(JSON.stringify({ level: "error", event, message, ...meta, ts: new Date().toISOString() }));
}
