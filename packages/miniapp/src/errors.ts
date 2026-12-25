import { ConnectError } from "@connectrpc/connect";
import { errorReason } from "@tokuly/api/errors";
import type { ErrorCode } from "./protocol.ts";

/** A call of the bridge Tokuly refused, or one that could not be made. */
export class BridgeError extends Error {
  readonly code:
    | ErrorCode
    /** The page is not open inside Tokuly. */
    | "NOT_IN_TOKULY"
    | "TIMEOUT"
    /** The token endpoint did not take the code (`message` says why). */
    | "TOKEN_REFUSED";

  constructor(code: BridgeError["code"], message: string) {
    super(message);
    this.code = code;
    this.name = "BridgeError";
  }
}

/**
 * Why a call was refused, by its name: a `BridgeError`'s `code`, or the reason the API gave
 * (`INSUFFICIENT_SCOPE`, `SPENDING_LIMIT_REACHED`, …). `undefined` for anything else, such as a
 * network that is gone.
 */
export function reasonOf(error: unknown): string | undefined {
  // A call that found its token old asks the bridge for another; Connect wraps what that refuses.
  const refused = error instanceof ConnectError ? error.cause : error;
  return refused instanceof BridgeError ? refused.code : errorReason(error);
}
