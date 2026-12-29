import { dayHeading } from "@tokuly/core/format";
import type { TFunction } from "i18next";

/** "今日" / "昨日" / "11月20日(金)" — with the year once it is not this one. */
export function dayLabel(date: Date, language: string, t: TFunction<"notes">, now?: Date): string {
  return dayHeading(
    date,
    language,
    { today: t("days.today"), yesterday: t("days.yesterday") },
    now,
  );
}
