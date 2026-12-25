import { identity } from "@tokuly/api";

/** What the page that changes a birthdate says, apart from what every signed-in page asks (`./birthdate.ts`). */

/** What follows from a change of the birthdate, in the order it is read (`settings:birthdate.change.effects`). */
export type BirthdateEffect =
  "asked" | "unchanged" | "under18" | "noPayouts" | "tooYoung" | "private";

/** What a person is told of a change before they confirm it (`PreviewBirthdateChange`). */
export function birthdateEffects(
  { route, limits }: Pick<identity.PreviewBirthdateChangeResponse, "route" | "limits">,
  me: Pick<identity.Me, "minor">,
): BirthdateEffect[] {
  const effects: BirthdateEffect[] =
    route === identity.BirthdateChangeRoute.CORRECTION ? [] : ["asked"];
  const { UNSPECIFIED, NO_PAYOUTS, TOO_YOUNG } = identity.BirthdateLimits;
  if (limits === UNSPECIFIED) effects.push("unchanged");
  else if (limits === NO_PAYOUTS) effects.push("noPayouts");
  else {
    // The strictest first; who was an adult until now also gets all that is a minor's.
    if (limits === TOO_YOUNG) effects.push("tooYoung");
    if (!me.minor) effects.push("under18");
  }
  return [...effects, "private"];
}

/** The ages a change may not cross without a moderator, as they stand in a sentence: 13・18, "13, 18". */
export function moderatedAges(
  { moderatedAges: ages }: Pick<identity.BirthdateState, "moderatedAges">,
  language: string,
): string {
  return ages.join(language.startsWith("ja") ? "・" : ", ");
}
