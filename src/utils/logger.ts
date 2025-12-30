export const logger = {
  info: (message: string, meta?: Record<string, unknown> | string) =>
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, meta ?? ''),

  warn: (message: string, meta?: Record<string, unknown> | string) =>
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, meta ?? ''),

  error: (message: string, meta?: Record<string, unknown> | string) =>
    console.error(
      `[ERROR] ${new Date().toISOString()} - ${message}`,
      meta ?? '',
    ),
};
