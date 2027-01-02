import { isMessage, type Message } from "@bufbuild/protobuf";
import { TimestampSchema } from "@bufbuild/protobuf/wkt";
import { ConnectError } from "@connectrpc/connect";
import { AccountSuspendedSchema, MeSchema } from "./gen/tokuly/identity/v1/identity_pb.js";
import { toMillis } from "./time.js";

/** The time a message says it was answered at (its `server_time`), in milliseconds. */
function timeIn(message: unknown): number | undefined {
  const at = (message as { serverTime?: unknown } | undefined)?.serverTime;
  return isMessage(at, TimestampSchema) ? toMillis(at) : undefined;
}

/** What an answer says of the server's time: itself, or the account (`Me`) it brings. */
export function timeOfAnswer(answer: Message): number | undefined {
  const { me } = answer as { me?: unknown };
  return timeIn(answer) ?? (isMessage(me, MeSchema) ? timeIn(me) : undefined);
}

/** What a refusal says of it: a suspended account's sign-in is answered with one. */
export const timeOfRefusal = (error: unknown): number | undefined =>
  error instanceof ConnectError ? timeIn(error.findDetails(AccountSuspendedSchema)[0]) : undefined;
