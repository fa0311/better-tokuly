import { geo, toMillis } from "@tokuly/api";
import { formatterLocale } from "@tokuly/i18n/language";
import type { i18n as I18n } from "i18next";
import { compactAge, compactDuration, kmh } from "../format";
import { isBlurred, isMoving, pinState, stayMillis } from "./model";

/** How somebody gets around, as their phone tells it. */
export const ACTIVITY_EMOJI: Partial<Record<geo.Activity, string>> = {
  [geo.Activity.WALKING]: "🚶",
  [geo.Activity.RUNNING]: "🏃",
  [geo.Activity.CYCLING]: "🚲",
  [geo.Activity.DRIVING]: "🚗",
  [geo.Activity.TRAIN]: "🚃",
  [geo.Activity.FLYING]: "✈️",
  [geo.Activity.BOAT]: "⛴️",
};

const ACTIVITY_KEYS: Partial<Record<geo.Activity, string>> = {
  [geo.Activity.STILL]: "still",
  [geo.Activity.WALKING]: "walking",
  [geo.Activity.RUNNING]: "running",
  [geo.Activity.CYCLING]: "cycling",
  [geo.Activity.DRIVING]: "driving",
  [geo.Activity.TRAIN]: "train",
  [geo.Activity.FLYING]: "flying",
  [geo.Activity.BOAT]: "boat",
};

/** A battery this empty is said in words, unless it charges. */
export const LOW_BATTERY = 20;

/** One thing a friend's sheet says about them right now; `battery` stands beside the drawn battery. */
export interface FriendFact {
  id: "sleeping" | "activity" | "stay" | "battery" | "temperature" | "localTime" | "lastSeen";
  text: string;
  tone: "plain" | "warn" | "good";
}

/**
 * What a friend's sheet says about how they are, in its order, from what the server let their pin
 * carry; nothing while they do not share. `zone` is the reader's own: a time there is said only
 * where it is another.
 */
export function friendFacts(
  i18n: I18n,
  location: geo.FriendLocation,
  now: number,
  zone: string,
): FriendFact[] {
  const state = pinState(location, now);
  if (!location.position || state === "paused") return [];
  const t = (key: string, values?: Record<string, unknown>) =>
    i18n.t(key, { ns: "map", ...values });
  const facts: FriendFact[] = [];
  const say = (id: FriendFact["id"], text: string, tone: FriendFact["tone"] = "plain") =>
    facts.push({ id, text, tone });

  if (location.sleeping) say("sleeping", `😴 ${t("sleeping")}`);
  if (state === "live") {
    const moving = isMoving(location, now);
    const stay = stayMillis(location, now);
    const key = ACTIVITY_KEYS[location.activity];
    const emoji = ACTIVITY_EMOJI[location.activity];
    if (moving) {
      const doing = t(`activity.${key ?? "moving"}`);
      say("activity", `${emoji ?? "💨"} ${doing} · ${kmh(location.speedMps)} km/h`);
    } else if (key && !(location.activity === geo.Activity.STILL && stay !== null)) {
      say("activity", [emoji, t(`activity.${key}`)].filter(Boolean).join(" "));
    }
    if (stay !== null)
      say("stay", `⏱ ${t("stationaryFor", { duration: compactDuration(i18n.language, stay) })}`);
  }
  const { batteryPercent, charging, temperatureCelsius, timeZone } = location;
  if (batteryPercent !== undefined) {
    if (charging) say("battery", t("charging"), "good");
    else if (batteryPercent <= LOW_BATTERY) say("battery", t("batteryLow"), "warn");
    else say("battery", t("batteryOk"));
  }
  if (temperatureCelsius !== undefined) say("temperature", `🌡 ${Math.round(temperatureCelsius)}°C`);
  if (timeZone && timeZone !== zone) {
    const time = new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
      hour: "2-digit",
      minute: "2-digit",
      timeZone,
    }).format(now);
    say("localTime", `🕐 ${t("localTime", { time })}`);
  }
  const age = compactAge(i18n, toMillis(location.recordedAt), now);
  say("lastSeen", t(isBlurred(location) ? "lastSeenAbout" : "lastSeen", { age }));
  return facts;
}
