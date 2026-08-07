import { Injectable, OnApplicationShutdown, Logger } from '@nestjs/common';

const DEFAULT_FORCE_EXIT_TIMEOUT_MS = 30_000;

type ShutdownHandler = (signal: string) => Promise<void> | void;

@Injectable()
export class GracefulShutdownService implements OnApplicationShutdown {
  private readonly logger = new Logger(GracefulShutdownService.name);
  private readonly cleanupHandlers: ShutdownHandler[] = [];
  private shuttingDown = false;
  private forceExitTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly forceExitTimeoutMs: number;

  constructor() {
    this.forceExitTimeoutMs = process.env['GRACEFUL_SHUTDOWN_TIMEOUT_MS']
      ? Number(process.env['GRACEFUL_SHUTDOWN_TIMEOUT_MS'])
      : DEFAULT_FORCE_EXIT_TIMEOUT_MS;
  }

  get isShuttingDown(): boolean {
    return this.shuttingDown;
  }

  registerCleanup(handler: ShutdownHandler): void {
    this.cleanupHandlers.push(handler);
  }

  enableForceExitTimeout(): void {
    const onSignal = (signal: string): void => {
      if (this.shuttingDown) {
        this.logger.warn({
          msg: `Received duplicate ${signal}, forcing exit`,
          signal,
        });
        process.exit(1);
      }

      this.shuttingDown = true;
      this.logger.log({
        msg: `Received ${signal}, starting graceful shutdown`,
        signal,
      });

      this.forceExitTimer = setTimeout(() => {
        this.logger.error({
          msg: `Graceful shutdown timed out after ${this.forceExitTimeoutMs}ms, forcing exit`,
          timeout: this.forceExitTimeoutMs,
        });
        process.exit(1);
      }, this.forceExitTimeoutMs);
      this.forceExitTimer.unref();
    };

    process.on('SIGTERM', () => onSignal('SIGTERM'));
    process.on('SIGINT', () => onSignal('SIGINT'));
    process.on('SIGQUIT', () => onSignal('SIGQUIT'));

    process.on('unhandledRejection', (reason) => {
      this.logger.error({
        msg: `Unhandled promise rejection: ${String(reason)}`,
        reason: reason instanceof Error ? reason.message : String(reason),
        stack: reason instanceof Error ? reason.stack : undefined,
      });
    });

    process.on('uncaughtException', (error) => {
      this.logger.error({
        msg: `Uncaught exception: ${error.message}`,
        error: error.message,
        stack: error.stack,
      });
      process.exit(1);
    });

    this.logger.log({
      msg: 'Force exit timeout and error handlers registered',
    });
  }

  async onApplicationShutdown(signal?: string): Promise<void> {
    if (this.forceExitTimer) {
      clearTimeout(this.forceExitTimer);
      this.forceExitTimer = undefined;
    }

    await this.runCleanup(signal ?? 'unknown');

    this.logger.log({ msg: 'OnApplicationShutdown complete' });
  }

  private async runCleanup(signal: string): Promise<void> {
    const count = this.cleanupHandlers.length;
    if (count === 0) return;

    this.logger.log({ msg: 'Running cleanup handlers', count });

    for (const [index, handler] of this.cleanupHandlers.entries()) {
      try {
        await handler(signal);
        this.logger.log({
          msg: `Cleanup handler ${index + 1}/${count} completed`,
        });
      } catch (error) {
        this.logger.error({
          msg: `Cleanup handler ${index + 1}/${count} failed`,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    this.logger.log({ msg: 'All cleanup handlers completed' });
  }
}
