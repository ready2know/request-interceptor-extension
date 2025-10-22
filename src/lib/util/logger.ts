import { EXTENSION_NAME } from "./globals"

enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4
}

class Logger {
  private static instance: Logger
  private logLevel: LogLevel = LogLevel.INFO
  private prefix: string = `[${EXTENSION_NAME}]`

  private constructor(logLevel: LogLevel = LogLevel.INFO) {
    this.logLevel = logLevel
  }

  static getInstance(logLevel: LogLevel = LogLevel.INFO): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger(logLevel)
    }
    return Logger.instance
  }

  setLogLevel(level: LogLevel): void {
    this.logLevel = level
  }

  setPrefix(prefix: string): void {
    this.prefix = prefix
  }

  debug(...args: any[]): void {
    if (this.logLevel <= LogLevel.DEBUG) {
      console.debug(this.prefix, ...args)
    }
  }

  info(...args: any[]): void {
    if (this.logLevel <= LogLevel.INFO) {
      console.info(this.prefix, ...args)
    }
  }

  warn(...args: any[]): void {
    if (this.logLevel <= LogLevel.WARN) {
      console.warn(this.prefix, ...args)
    }
  }

  error(...args: any[]): void {
    if (this.logLevel <= LogLevel.ERROR) {
      console.error(this.prefix, ...args)
    }
  }

  log(...args: any[]): void {
    this.info(...args)
  }
}

export const logger = Logger.getInstance(LogLevel.DEBUG)
export { LogLevel }

