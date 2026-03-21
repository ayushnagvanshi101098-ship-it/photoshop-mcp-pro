/**
 * Logger that writes ONLY to stderr (stdout is reserved for MCP JSON-RPC).
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

const LEVEL_LABELS: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: 'DEBUG',
  [LogLevel.INFO]: 'INFO',
  [LogLevel.WARN]: 'WARN',
  [LogLevel.ERROR]: 'ERROR',
};

function parseLogLevel(value: string | undefined): LogLevel {
  if (!value) return LogLevel.INFO;
  const upper = value.toUpperCase();
  switch (upper) {
    case 'DEBUG':
    case '0':
      return LogLevel.DEBUG;
    case 'INFO':
    case '1':
      return LogLevel.INFO;
    case 'WARN':
    case '2':
      return LogLevel.WARN;
    case 'ERROR':
    case '3':
      return LogLevel.ERROR;
    default:
      return LogLevel.INFO;
  }
}

class Logger {
  private level: LogLevel;

  constructor() {
    this.level = parseLogLevel(process.env.LOG_LEVEL);
  }

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  getLevel(): LogLevel {
    return this.level;
  }

  private write(level: LogLevel, message: string, ...args: unknown[]): void {
    if (level < this.level) return;

    const timestamp = new Date().toISOString();
    const label = LEVEL_LABELS[level];
    const prefix = `[${timestamp}] [${label}]`;

    const formatted = args.length > 0
      ? `${prefix} ${message} ${args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')}`
      : `${prefix} ${message}`;

    process.stderr.write(formatted + '\n');
  }

  debug(message: string, ...args: unknown[]): void {
    this.write(LogLevel.DEBUG, message, ...args);
  }

  info(message: string, ...args: unknown[]): void {
    this.write(LogLevel.INFO, message, ...args);
  }

  warn(message: string, ...args: unknown[]): void {
    this.write(LogLevel.WARN, message, ...args);
  }

  error(message: string, ...args: unknown[]): void {
    this.write(LogLevel.ERROR, message, ...args);
  }
}

export const logger = new Logger();
