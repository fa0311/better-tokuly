import { useQuery } from "@tanstack/react-query";
import { engagement, geo } from "@tokuly/api";
import {
  livePlaceQuery,
  ON_THE_MAP_HINTS,
  type OnTheMapChoice,
  onTheMapChoice,
  onTheMapHint,
  postedPlaceQuery,
  postingFixQuery,
} from "@tokuly/core/map";
import { MapPin } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PostSwitch } from "#/components/post-switch";
import { reportFreshFix } from "#/features/map/fresh-fix";
import { api } from "#/lib/api";
import { useSettings } from "./data";

const locationClient = () => api().service(geo.LocationService);
const engagementClient = () => api().service(engagement.EngagementService);

/** Whether what is about to be posted carries where its author is, and the way to say so. */
export interface OnTheMap extends OnTheMapChoice {
  choose(onMap: boolean): void;
}

/**
 * The choice, for a composer (`onTheMapChoice`). While it is open, the server is told where they
 * are now: that is where it goes. `liveId`: a live of theirs that it is made from (its recording, a
 * short from its clip), which goes where the live was.
 */
export function useOnTheMap(liveId = ""): OnTheMap {
  const settings = useSettings();
  const enabled = settings.data?.privacy?.sharePostsOnMap === true;
  const place = useQuery({ ...postedPlaceQuery(locationClient), enabled });
  const fix = useQuery({ ...postingFixQuery(reportFreshFix), enabled });
  const live = useQuery({
    ...livePlaceQuery(engagementClient, liveId),
    enabled: enabled && liveId !== "",
  });
  const [chosen, choose] = useState<boolean>();
  const setting = settings.isPending ? undefined : enabled;
  return { ...onTheMapChoice({ setting, place, looking: fix.isPending, live, chosen }), choose };
}

/**
 * "On the map", the last line above the button that posts, the same in every
 * composer. `idle`: what is posted now is recorded nowhere (it is planned for
 * later); the line keeps its place. What is from a live has its place at any time.
 * Refused by the server for now, it is dimmed the same way and says why where the
 * hint is. `dark`: over a picture.
 */
export function OnTheMapSwitch({
  place,
  idle: later = false,
  disabled = false,
  dark = false,
}: {
  place: OnTheMap;
  idle?: boolean;
  /** It is being posted. */
  disabled?: boolean;
  dark?: boolean;
}) {
  const { t } = useTranslation("common");
  const { onMap, offered, choose, refused, ofLive } = place;
  if (offered === false) return null;
  const idle = later && !ofLive;
  const hint = t(onTheMapHint(place, later));
  // Its room is there while that is read.
  const seen =
    offered === undefined ? "opacity-0" : idle || disabled || refused ? "opacity-50" : "";
  return (
    <PostSwitch
      testID="on-the-map"
      icon={MapPin}
      label={t("onTheMap.label")}
      hint={hint}
      otherHints={ON_THE_MAP_HINTS.map((key) => t(key))}
      value={onMap && !idle}
      onChange={choose}
      disabled={idle || disabled || !offered || Boolean(refused)}
      dark={dark}
      seen={seen}
    />
  );
}
