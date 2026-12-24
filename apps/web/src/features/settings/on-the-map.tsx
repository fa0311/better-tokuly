import { Switch } from "@base-ui/react/switch";
import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  type OnTheMapChoice,
  onTheMapChoice,
  postedPlaceQuery,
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

/** Whether what is about to be posted carries where its author is, and the way to say so. */
export interface OnTheMap extends OnTheMapChoice {
  choose(onMap: boolean): void;
}

/**
 * The choice, for a composer (`onTheMapChoice`). While it is open, the server is told where they
 * are now: that is where it goes.
 */
export function useOnTheMap(): OnTheMap {
  const settings = useSettings();
  const enabled = settings.data?.privacy?.sharePostsOnMap === true;
  const place = useQuery({ ...postedPlaceQuery(locationClient), enabled });
  const fix = useQuery({ ...postingFixQuery(reportFreshFix), enabled });
  const [chosen, choose] = useState<boolean>();
  const setting = settings.isPending ? undefined : enabled;
  return { ...onTheMapChoice({ setting, place, looking: fix.isPending, chosen }), choose };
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
