import { type common, errorReason, social } from "@tokuly/api";
import { askForBump, claimProblem, PRECISE_ENOUGH_METERS } from "@tokuly/core/map";
import { nameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { currentPosition } from "#/platform/location";
import { useLocations } from "./locations-store";
import { sendFix, useSharing } from "./sharing";

/**
 * What is thrown at a friend's pin: reactions, a buzz, knocks, and the bump of two phones in one
 * place. Each says in a toast what came of it.
 */

const interactionClient = () => api().service(social.InteractionService);
const t = (key: string, words?: object) => i18n.t(key, { ns: "map", ...words });

/** What the friend is called where it was sent from. */
type Whom = { user: common.UserSummary; name: string };

/** Sends it as the account that tapped; a refusal is said, and answers `false`. */
async function send(request: () => Promise<unknown>, done: string): Promise<boolean> {
  try {
    if ((await asAccount(request)) === undefined) return false;
    toast.success(done);
    return true;
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "map" }));
    return false;
  }
}

export const throwReaction = (
  userId: string,
  reaction: { kind: social.MapReactionKind; emoji?: string; stampId?: string },
  intensity: number,
) =>
  send(
    () => interactionClient().sendMapReaction({ userIds: [userId], intensity, ...reaction }),
    t("reactions.sent"),
  );

export const buzz = ({ user, name }: Whom) =>
  send(() => interactionClient().buzz({ userId: user.id }), t("nudge.buzzSent", { name }));

export const knock = ({ user, name }: Whom, count = 1) =>
  send(
    () => interactionClient().knock({ userId: user.id, count }),
    t("nudge.knockSent", { name, count }),
  );

/** A fix this recent stands for where the phone is now. */
const FRESH_FIX_MS = 10_000;

/** Where the phone is now, once the server has it too: a bump counts only there. */
async function freshFix() {
  const { userId } = useSharing.getState();
  const known = useLocations.getState().own;
  if (!userId || !known) return null;
  const position =
    Date.now() - known.recordedAt <= FRESH_FIX_MS ? known : ((await currentPosition()) ?? known);
  return (await sendFix(position, userId)) === null ? null : position;
}

let bumping = false;

/** One bump: this phone shakes here and now, and somebody beside it does the same within seconds. */
export async function tryBump(myId: string | undefined, intensity = 1.5): Promise<void> {
  if (bumping) return;
  bumping = true;
  // The bump is of the account that tapped, also after the wait for a position.
  const owner = currentAccount();
  const waiting = toast.loading(t("bump.waiting"));
  try {
    const own = await freshFix();
    if (!own) return void toast.error(t("bump.needLocation"));
    // An approximate position is refused anyway: said without asking.
    if (own.accuracyMeters > PRECISE_ENOUGH_METERS)
      return void toast.error(i18n.t("LOCATION_TOO_COARSE", { ns: "errors" }));
    const bump = await asAccount(
      async () => ({
        met: await askForBump(interactionClient(), own, intensity),
      }),
      owner,
    );
    if (!bump) return;
    const other = bump.met?.participants.find((participant) => participant.id !== myId);
    if (!bump.met || !other) return void toast(t("bump.nobody"));
    const name = nameOf({ user: other });
    toast.success(
      bump.met.friendRequestCreated
        ? t("bump.requestSent", { name })
        : t("reactions.bumped", { name, count: bump.met.pairCount }),
    );
  } catch (error) {
    const problem = claimProblem(errorReason(error));
    toast.error(
      problem ? i18n.t(problem, { ns: "errors" }) : errorMessage(error, { namespace: "map" }),
    );
  } finally {
    toast.dismiss(waiting);
    bumping = false;
  }
}
