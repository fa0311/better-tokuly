import { identity } from "@tokuly/api";

/** What the page that changes a birthdate says, apart from what every signed-in page asks (`./birthdate.ts`). */

/** What follows from a change of the birthdate, in the order it is read (`settings:birthdate.change.effects`). */
export type BirthdateEffect =
  | "asked"
  | "unchanged"
  | "under18"
  | "otherServers"
  | "defaults"
  | "under16"
  | "tooYoung"
  | "private";

/** What a person is told of a change before they confirm it (`PreviewBirthdateChange`). */
export function birthdateEffects(
  { route, limits }: Pick<identity.PreviewBirthdateChangeResponse, "route" | "limits">,
  me: Pick<identity.Me, "minor">,
): BirthdateEffect[] {
  const effects: BirthdateEffect[] =
    route === identity.BirthdateChangeRoute.CORRECTION ? [] : ["asked"];
  const { UNSPECIFIED, UNDER_16, TOO_YOUNG } = identity.BirthdateLimits;
  if (limits === UNSPECIFIED) effects.push("unchanged");
  else {
    // The strictest first; who was an adult until now also gets all that is a minor's.
    if (limits === TOO_YOUNG) effects.push("tooYoung");
    if (!me.minor) effects.push("under18");
    if (limits === UNDER_16) effects.push("under16");
    effects.push("defaults");
    if (!me.minor) effects.push("otherServers");
  }
  return [...effects, "private"];
}
