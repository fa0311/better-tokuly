import type { common } from "@tokuly/api";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { toast } from "sonner";
import { nameAsGiven } from "#/components/identity";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { interactionClient } from "./data";

/**
 * The pokes that take nothing but a tap (`tryBump` in `./bump` is the third). What came of one is
 * said in a toast. Loaded with the first tap by the screens that have nothing else of the map.
 */
export { tryBump } from "./bump";

/** `name`: what the friend is called where it was sent from. */
type Whom = { user: common.UserSummary; name?: string };

export const buzz = ({ user, name = nameAsGiven({ user }) }: Whom): Promise<void> =>
  send(() => interactionClient().buzz({ userId: user.id }), "nudge.buzzSent", { name });

export const knock = ({ user, name = nameAsGiven({ user }) }: Whom, count = 1): Promise<void> =>
  send(() => interactionClient().knock({ userId: user.id, count }), "nudge.knockSent", {
    name,
    count,
  });

async function send(
  request: () => Promise<unknown>,
  done: "nudge.buzzSent" | "nudge.knockSent",
  words: { name: string; count?: number },
): Promise<void> {
  try {
    await request();
    say(MAP_ANSWERS, done, words);
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "map" }));
  }
}
