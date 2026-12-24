import { useQuery } from "@tanstack/react-query";
import { type OnTheMapChoice, onTheMapChoice, postedPlaceQuery } from "@tokuly/core/map";
import { settingsQuery } from "@tokuly/core/settings";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { accountClient, locationClient } from "#/lib/api";
import { cn } from "#/lib/cn";

/** Whether the new stream carries where the streamer is, and the way to say so. */
export interface OnTheMap extends OnTheMapChoice {
  choose(onMap: boolean): void;
}

/** The choice every composer of Tokuly has (`onTheMapChoice`); asked only while `open`. */
export function useOnTheMap(open: boolean): OnTheMap {
  const settings = useQuery({ ...settingsQuery(accountClient), enabled: open });
  const enabled = settings.data?.privacy?.sharePostsOnMap === true;
  const place = useQuery({ ...postedPlaceQuery(locationClient), enabled: open && enabled });
  const [chosen, choose] = useState<boolean>();
  const setting = settings.isPending ? undefined : enabled;
  return { ...onTheMapChoice({ setting, place, chosen }), choose };
}

/**
 * "On the map", the last line above the button that makes the stream. A stream planned for later
 * (`idle`) is recorded nowhere: the line keeps its place, dimmed, and says so.
 */
export function OnTheMapRow({
  place: { onMap, offered, choose, refused, startedOff },
  idle,
}: {
  place: OnTheMap;
  idle: boolean;
}) {
  const { t } = useTranslation("common");
  if (offered === false) return null;
  const closed = idle || Boolean(refused);
  return (
    <label
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-2xl bg-surface-2 px-3 py-1.5",
        // Its room is there while the answer is on its way.
        offered === undefined && "invisible",
        closed && "opacity-50",
      )}
      data-testid="on-the-map"
    >
      <MapPin className="size-5 shrink-0 text-coral" />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-sm font-black">{t("onTheMap.label")}</span>
        <span className="block text-xs text-ink-soft">
          {t(
            idle
              ? "onTheMap.later"
              : (refused ?? (startedOff ? "onTheMap.hidden" : "onTheMap.hint")),
          )}
        </span>
      </span>
      <input
        type="checkbox"
        className="size-5 shrink-0 accent-[var(--brand)]"
        checked={onMap && !idle}
        disabled={closed || !offered}
        onChange={(event) => choose(event.target.checked)}
      />
    </label>
  );
}
