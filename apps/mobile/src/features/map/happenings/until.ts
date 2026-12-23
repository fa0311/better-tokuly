import { countdown, type Happening } from "@tokuly/core/happenings";
import { useTranslation } from "react-i18next";
import { useNow } from "#/lib/clock";

/** How long until a planned thing begins ("あと2時間"), again each half minute. */
export function useUntil(): (thing: Happening) => string | undefined {
  const { t } = useTranslation("map");
  const now = useNow();
  return (thing) => {
    if (thing.kind !== "plan") return undefined;
    const { unit, count } = countdown(thing, now);
    return t(`happenings.until.${unit}`, { count });
  };
}
