import { ConnectError, ERROR_REASON_HEADER } from "@tokuly/api";

/**
 * Something this device refuses, as the server says what it refuses: by a reason, for which the
 * screens have the words (`errorMessage`).
 */
export class Refusal extends ConnectError {
  constructor(reason: string, message: string, options?: { cause?: unknown }) {
    super(message, undefined, { [ERROR_REASON_HEADER]: reason }, undefined, options?.cause);
  }
}
