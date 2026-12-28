import { type geo, toMillis } from "@tokuly/api";
import { compactDuration, kmh, pinAge } from "@tokuly/core/format";
import { ACTIVITY_EMOJI, isBlurred, isMoving, pinState, stayMillis } from "@tokuly/core/map";
import i18n from "#/lib/i18n";

/** The pill under a friend's pin: paused, roughly here, on the move, how long here, or how fresh. */
export function pinLabel(location: geo.FriendLocation, now: number): string {
  const t = (key: string) => i18n.t(key, { ns: "map" });
  if (pinState(location, now) === "paused") return t("pin.paused");
  if (isBlurred(location)) return t("pin.around");
  if (isMoving(location, now))
    return `${ACTIVITY_EMOJI[location.activity] ?? ""} ${kmh(location.speedMps)} km/h`.trim();
  const stay = stayMillis(location, now);
  if (stay !== null) return compactDuration(i18n.language, stay);
  return pinAge(i18n, toMillis(location.recordedAt), now);
}
