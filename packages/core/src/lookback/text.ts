import type { i18n as I18n } from "i18next";
import { parseDay } from "../format";
import { entryTitle } from "../plans";
import type { PastDay } from "./month";

const ns = { ns: ["lookback", "history"] } as const;

/** What names a day in a list: where it was, else what was planned, else the kinds it holds. */
export function pastTitle(i18n: I18n, day: PastDay): string {
  const plan = day.plans[0];
  return (
    day.outing?.topLocality ||
    (plan && entryTitle(plan, i18n.language)) ||
    day.kinds.map((kind) => i18n.t(`kind.${kind}`, ns)).join(i18n.t("and", ns)) ||
    i18n.t("history:calendar.legendMemo", ns)
  );
}

/** What a day holds, counted, for the line under its name. */
export function pastFacts(
  i18n: I18n,
  day: PastDay,
  formatDistance: (meters: number) => string,
): string {
  const facts = day.kinds.map((kind) => {
    switch (kind) {
      case "route":
        return day.outing && day.outing.distanceMeters >= 1
          ? formatDistance(day.outing.distanceMeters)
          : i18n.t("kind.route", ns);
      case "visit":
        return i18n.t("history:day.visits", { ...ns, count: day.outing?.visitCount ?? 0 });
      case "moment":
        return Number(day.moment?.lateSeconds) <= 0
          ? `⚡ ${i18n.t("kind.moment", ns)}`
          : i18n.t("kind.moment", ns);
      default:
        return i18n.t("counted", {
          ...ns,
          kind: i18n.t(`kind.${kind}`, ns),
          count: {
            story: day.story?.storyCount ?? 0,
            vlog: day.vlog?.count ?? 0,
            plan: day.plans.length,
            log: day.log,
          }[kind],
        });
    }
  });
  if (day.outing?.newCellCount)
    facts.push(i18n.t("history:day.newCells", { ...ns, count: day.outing.newCellCount }));
  return facts.join("・");
}

/** A day of the month for assistive technology: its date and what it holds. */
export function pastLabel(i18n: I18n, date: string, day: PastDay | undefined): string {
  const name = parseDay(date)?.toLocaleDateString(i18n.language, { month: "long", day: "numeric" });
  const kinds = day?.kinds.map((kind) => i18n.t(`kind.${kind}`, ns)).join(i18n.t("and", ns));
  return kinds ? `${name}: ${kinds}` : (name ?? date);
}
