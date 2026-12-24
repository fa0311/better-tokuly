import { countdown, type Happening } from "@tokuly/core/happenings";
import { useCallback } from "react";
import { useTranslation } from "#/lib/use-translation";
import { serverNow } from "../clock";
import { useNow } from "../data";

/** How long until a planned thing begins ("あと2時間"), again each minute. */
export function useUntil(): (thing: Happening) => string | undefined {
  const { t } = useTranslation("map");
  const now = useNow(60_000);
  return useCallback(
    (thing) => {
      if (thing.kind !== "plan") return undefined;
      const { unit, count } = countdown(thing, Math.max(now, serverNow()));
      return t(`happenings.until.${unit}`, { count });
    },
    [t, now],
  );
}
