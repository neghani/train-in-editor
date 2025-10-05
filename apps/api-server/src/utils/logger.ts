/**
 * Logger Utility
 * Implements PRINCIPLES.md logging standards
 */

interface LogEntry {
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

class Logger {
  private formatMessage(level: string, message: string, data?: Record<string, unknown>): string {
    const timestamp = new Date().toISOString();
    const logEntry: LogEntry = {
      level: level as LogEntry['level'],
      message,
      timestamp,
      data
    };
    
    return JSON.stringify(logEntry);
  }

  info(message: string, data?: Record<string, unknown>): void {
    console.log(this.formatMessage('info', message, data));
  }

  warn(message: string, data?: Record<string, unknown>): void {
    console.warn(this.formatMessage('warn', message, data));
  }

  error(message: string, data?: Record<string, unknown>): void {
    console.error(this.formatMessage('error', message, data));
  }

  debug(message: string, data?: Record<string, unknown>): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(this.formatMessage('debug', message, data));
    }
  }
}

export const logger = new Logger();

