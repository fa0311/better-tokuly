export interface ConnectErrorDetail {
  type: string;
  value?: string;
  debug?: unknown;
  [key: string]: unknown;
}

export interface TokulyApiErrorOptions {
  status: number;
  code?: string;
  message: string;
  details?: ConnectErrorDetail[];
  tokulyError?: string;
  raw?: unknown;
  cause?: unknown;
}

export class TokulyApiError extends Error {
  readonly status: number;
  readonly code: string | undefined;
  readonly details: ConnectErrorDetail[];
  readonly tokulyError: string | undefined;
  readonly raw: unknown;

  constructor(options: TokulyApiErrorOptions) {
    super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = "TokulyApiError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details ?? [];
    this.tokulyError = options.tokulyError;
    this.raw = options.raw;
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      status: this.status,
      code: this.code,
      details: this.details,
      tokulyError: this.tokulyError,
    };
  }
}
