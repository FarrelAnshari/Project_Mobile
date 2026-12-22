/**
 * Parkin — Smart Campus Parking
 * Utility: Production-Safe Logger
 *
 * - debug() & info() hanya aktif saat ENV.DEBUG_MODE === true (mati di production).
 * - warn() & error() selalu menyamarkan (redact) token, password, dan data sensitif.
 */

import { ENV } from '../config/env';

const SENSITIVE_KEY_PATTERN = /(token|password|secret|authorization|cookie|credential|api[-_]?key)/i;

const TOKEN_PATTERNS: RegExp[] = [
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
  /eyJ[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]*/g,
  /ExponentPushToken\[[^\]]+\]/gi,
  /parkin-local-[A-Za-z0-9\-_]+/gi,
];

function redactString(value: string): string {
  let out = value;
  for (const pattern of TOKEN_PATTERNS) {
    out = out.replace(pattern, '[REDACTED]');
  }
  return out;
}

function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 3) return '[MAX_DEPTH]';
  if (typeof value === 'string') return redactString(value);
  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactString(value.message),
    };
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, depth + 1));
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      clean[key] = SENSITIVE_KEY_PATTERN.test(key)
        ? '[REDACTED]'
        : redactValue(val, depth + 1);
    }
    return clean;
  }
  return value;
}

function formatArgs(args: unknown[]): unknown[] {
  return args.map((arg) => redactValue(arg));
}

export const logger = {
  debug: (...args: unknown[]) => {
    if (!ENV.DEBUG_MODE) return;
    console.log(...formatArgs(args));
  },

  info: (...args: unknown[]) => {
    if (!ENV.DEBUG_MODE) return;
    console.info(...formatArgs(args));
  },

  warn: (...args: unknown[]) => {
    console.warn(...formatArgs(args));
  },

  error: (...args: unknown[]) => {
    console.error(...formatArgs(args));
  },
};

export default logger;
