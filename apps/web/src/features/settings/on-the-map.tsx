import { Switch } from "@base-ui/react/switch";
import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  postedPlaceQuery,
  postedPlaceRefusal,
  postedPlaceStartsOff,
  postingFixQuery,
} from "@tokuly/core/map";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { reportFreshFix } from "#/features/map/own-location";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useSettings } from "./data";

const locationClient = () => api().service(geo.LocationService);

/** Whether what is about to be posted carries where its author is. */
export interface OnTheMap {
  /** What to send as `on_map`. */
  onMap: boolean;
  /** Whether it is theirs to choose; `undefined` until it is known where the choice starts. */
  offered: boolean | undefined;
  choose(onMap: boolean): void;
  /** Why it would not be on the map now (the words' key): the choice is dimmed and says so. */
  refused: ReturnType<typeof postedPlaceRefusal>;
  /** It is off because they hide their position from everybody, and not by their choice. */
  startedOff: boolean;
}

/**
 * The choice every composer has: it starts where the setting "show on the map
 * what you post" is, but off while they hide their position from everybody:
 * then they turn it on for the thing. With the setting off there is nothing to choose.
 * What the server says would not be on the map now is not offered as if it were.
 * While it is open, the server is told where they are now: that is where it goes.
 */
export function useOnTheMap(): OnTheMap {
  const settings = useSettings();
  const enabled = settings.data?.privacy?.sharePostsOnMap === true;
  const { data: place, isPending } = useQuery({ ...postedPlaceQuery(locationClient), enabled });
  const offered = settings.isPending || (enabled && isPending) ? undefined : enabled;
  const fix = useQuery({ ...postingFixQuery(reportFreshFix), enabled });
  const refused = postedPlaceRefusal(place, fix.isPending);
  const startsOff = postedPlaceStartsOff(place);
  const [chosen, choose] = useState<boolean>();
  return {
    onMap: offered === true && (chosen ?? !startsOff) && !refused,
    offered,
    choose,
    refused,
    startedOff: chosen === undefined && startsOff,
  };
}

/**
 * "On the map", the last line above the button that posts, the same in every
 * composer. `idle`: what is posted now is recorded nowhere (it is planned for
 * later); the line keeps its place. Refused by the server for now, it is dimmed the same way and
 * says why where the hint is. `dark`: over a picture.
 */
export function OnTheMapSwitch({
  place: { onMap, offered, choose, refused, startedOff },
  idle = false,
  dark = false,
  className,
}: {
  place: OnTheMap;
  idle?: boolean;
  dark?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("common");
  if (offered === false) return null;
  const closed = idle || Boolean(refused);
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the switch renders the control inside this label.
    <label
      data-testid="on-the-map"
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-2xl px-3 py-1.5",
        dark ? "bg-white/15" : "bg-surface-2",
        // Its room is there while that is read.
        offered === undefined && "invisible",
        closed && "opacity-50",
        className,
      )}
    >
      <MapPin className={cn("size-5 shrink-0", dark ? "text-white" : "text-coral")} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-sm font-black">{t("onTheMap.label")}</span>
        <span className={cn("block text-xs", dark ? "text-white/80" : "text-ink-soft")}>
          {t(
            idle
              ? "onTheMap.later"
              : (refused ?? (startedOff ? "onTheMap.hidden" : "onTheMap.hint")),
          )}
        </span>
      </span>
      <Switch.Root
        checked={onMap && !idle}
        onCheckedChange={choose}
        disabled={closed || !offered}
        className="relative h-7 w-12 shrink-0 rounded-full border-2 border-ink bg-surface-3 transition-colors data-[checked]:bg-lime"
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full border-2 border-ink bg-surface transition-transform duration-200 ease-bounce data-[checked]:translate-x-[1.35rem]" />
      </Switch.Root>
    </label>
  );
}
