import { countdown, type Happening } from "@tokuly/core/happenings";
import { serverNow } from "@tokuly/core/server/clock";
import { useCallback } from "react";
import { useTranslation } from "#/lib/use-translation";
import { useServerNow } from "../data";

/** How long until a planned thing begins ("あと2時間"), again each minute. */
export function useUntil(): (thing: Happening) => string | undefined {
  const { t } = useTranslation("map");
  const now = useServerNow(60_000);
  return useCallback(
    (thing) => {
      if (thing.kind !== "plan") return undefined;
      const { unit, count } = countdown(thing, Math.max(now, serverNow()));
      return t(`happenings.until.${unit}`, { count });
    },
    [t, now],
  );
}
