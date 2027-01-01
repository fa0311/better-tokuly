import { geo, toMillis } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { compactAge, compactDuration, formatDate, kmh } from "../format";
import { isBlurred, isMoving, pinState, stayMillis } from "./model";
import type { FriendMark } from "./pin";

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
    const time = formatDate(i18n.language, now, "time", timeZone);
    say("localTime", `🕐 ${t("localTime", { time })}`);
  }
  const age = compactAge(i18n, toMillis(location.recordedAt), now);
  say("lastSeen", t(isBlurred(location) ? "lastSeenAbout" : "lastSeen", { age }));
  return facts;
}

/** One chip of the line a friend's card has for what they are up to and how they are. */
export interface FriendChip extends Omit<FriendFact, "id"> {
  id: FriendFact["id"] | FriendMark["id"];
  /** Where it opens on the map. */
  path?: string;
}

/**
 * The line of a friend's card: what they are up to, then how they are. A mark that stood there already (`before`,
 * the IDs as they were drawn) keeps its place, and one that comes while the card is open stands behind it: what can
 * be pressed is never pushed from under a finger, and what is new is seen without scrolling to the end.
 */
export function friendChips(
  marks: readonly FriendMark[],
  facts: readonly FriendFact[],
  before: readonly string[] = [],
): FriendChip[] {
  const place = ({ id }: FriendMark) => (before.includes(id) ? before.indexOf(id) : before.length);
  return [
    ...[...marks]
      .sort((a, b) => place(a) - place(b))
      .map(({ id, emoji, text, path }) => ({
        id,
        text: `${emoji} ${text}`,
        tone: "good" as const,
        ...(path && { path }),
      })),
    ...facts,
  ];
}
