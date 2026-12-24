import { identity, toMillis } from "@tokuly/api";

/**
 * The account was made before sign-up asked for a birthdate: the app asks for
 * it after signing in. Until it is given the account counts as under 18
 * (`Me.minor`). A bot has no birthdate of its own; it goes by its owner.
 */
export function asksForBirthdate(me: identity.Me): boolean {
  return !me.bot && me.birthdate === "";
}

/**
 * Under the minimum age by the birthdate given: the app shows only why, and
 * the way to delete the account or to ask for another birthdate, until that
 * birthday.
 */
export function isTooYoung(me: identity.Me | null): boolean {
  return me?.tooYoung === true;
}

/**
 * A timer is not trusted with more than this at once: it does not run while
 * the device sleeps, and one of weeks does not fit in it at all.
 */
const LONGEST_WAIT_MS = 6 * 3600_000;
/** After the date, while the server still says too young (a clock ahead of the server's). */
const RETRY_MS = 60_000;

/** When the server lets a too-young account in (`Me.tooYoungUntil`, ms); 0 when it is not too young. */
export function tooYoungUntil(me: identity.Me | null): number {
  return isTooYoung(me) ? toMillis(me?.tooYoungUntil) : 0;
}

/**
 * Keeps a too-young account's app from waiting for a manual reload: at
 * `until` (`tooYoungUntil`) `recheck` asks again (a token refresh, which
 * brings the new `Me`). `onWake` subscribes to the app coming back to the
 * screen (a tab shown again, an app brought to the front): a device that
 * slept through the moment asks at once. Returns the function that stops it.
 */
export function watchTooYoung(
  until: number,
  recheck: () => Promise<unknown>,
  onWake: (listener: () => void) => () => void,
): () => void {
  if (until === 0) return () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  let asking = false;
  let stopped = false;

  const schedule = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(check, Math.min(Math.max(ms, 0), LONGEST_WAIT_MS));
  };
  async function check() {
    if (stopped || asking) return;
    const left = until - Date.now();
    if (left > 0) return schedule(left);
    asking = true;
    clearTimeout(timer);
    await recheck().catch(() => {});
    asking = false;
    if (!stopped) schedule(RETRY_MS);
  }

  const unsubscribe = onWake(() => {
    if (Date.now() >= until) void check();
  });
  schedule(until - Date.now());
  return () => {
    stopped = true;
    clearTimeout(timer);
    unsubscribe();
  };
}

/**
 * Whether the birthdate screen shows now. `later` is the account that
 * answered 「あとで」 during this sign-in: the app forgets it when the
 * account signs out (or another one becomes active), so the next sign-in
 * asks again.
 */
export function asksForBirthdateNow(me: identity.Me | null, later: string | null): boolean {
  return me !== null && asksForBirthdate(me) && later !== me.user?.id;
}

/** The caller's birthdate, what waits and what may still be changed (`GetBirthdate`). */
export const birthdateKey = ["identity", "birthdate"] as const;

/**
 * What the page of the birthdate offers: the change that waits for a moderator, when another may be
 * asked for after a refusal, or the form. The own correction stays open after a refusal, as far as it
 * takes no moderator; the server refuses the rest until then.
 */
export function birthdateStage(
  state: identity.BirthdateState,
  now = Date.now(),
): "waiting" | "later" | "form" {
  if (state.waiting) return "waiting";
  if (!state.correctionLeft && toMillis(state.nextRequestAt) > now) return "later";
  return "form";
}

/** What follows from a change of the birthdate, in the order it is read (`settings:birthdate.change.effects`). */
export type BirthdateEffect =
  "once" | "asked" | "unchanged" | "under18" | "defaults" | "under16" | "tooYoung" | "private";

/** What a person is told of a change before they confirm it (`PreviewBirthdateChange`). */
export function birthdateEffects(
  { route, limits }: Pick<identity.PreviewBirthdateChangeResponse, "route" | "limits">,
  me: Pick<identity.Me, "minor">,
): BirthdateEffect[] {
  const effects: BirthdateEffect[] =
    route === identity.BirthdateChangeRoute.CORRECTION ? ["once"] : ["asked"];
  const { UNSPECIFIED, UNDER_16, TOO_YOUNG } = identity.BirthdateLimits;
  if (limits === UNSPECIFIED) effects.push("unchanged");
  else {
    // The strictest first; who was an adult until now also gets all that is a minor's.
    if (limits === TOO_YOUNG) effects.push("tooYoung");
    if (!me.minor) effects.push("under18");
    if (limits === UNDER_16) effects.push("under16");
    effects.push("defaults");
  }
  return [...effects, "private"];
}
