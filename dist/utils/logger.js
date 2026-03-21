/**
 * Logger that writes ONLY to stderr (stdout is reserved for MCP JSON-RPC).
 */
export var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
})(LogLevel || (LogLevel = {}));
const LEVEL_LABELS = {
    [LogLevel.DEBUG]: 'DEBUG',
    [LogLevel.INFO]: 'INFO',
    [LogLevel.WARN]: 'WARN',
    [LogLevel.ERROR]: 'ERROR',
};
function parseLogLevel(value) {
    if (!value)
        return LogLevel.INFO;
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
    level;
    constructor() {
        this.level = parseLogLevel(process.env.LOG_LEVEL);
    }
    setLevel(level) {
        this.level = level;
    }
    getLevel() {
        return this.level;
    }
    write(level, message, ...args) {
        if (level < this.level)
            return;
        const timestamp = new Date().toISOString();
        const label = LEVEL_LABELS[level];
        const prefix = `[${timestamp}] [${label}]`;
        const formatted = args.length > 0
            ? `${prefix} ${message} ${args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')}`
            : `${prefix} ${message}`;
        process.stderr.write(formatted + '\n');
    }
    debug(message, ...args) {
        this.write(LogLevel.DEBUG, message, ...args);
    }
    info(message, ...args) {
        this.write(LogLevel.INFO, message, ...args);
    }
    warn(message, ...args) {
        this.write(LogLevel.WARN, message, ...args);
    }
    error(message, ...args) {
        this.write(LogLevel.ERROR, message, ...args);
    }
}
export const logger = new Logger();
//# sourceMappingURL=logger.js.map