import { zoneLabel } from "@tokuly/core/format/time-zone";
import { rawTimeZones } from "@vvo/tzdb";

let names: string[] | undefined;

/** `America/Port_of_Spain` before `America/Port-au-Prince`, as the names read; Hermes takes a second to do it by `localeCompare`. */
const inOrder = (name: string) => zoneLabel(name).toLowerCase();

/**
 * The names of the IANA zones people pick from (`@vvo/tzdb`: Hermes has no `Intl.supportedValuesOf`), UTC
 * included. Only the names: the package's `getTimeZones` also works out the offset of each of its zones, for
 * which Hermes makes a formatter each, and the page that asked for them stood still for seconds.
 */
export function zoneNames(): string[] {
  names ??= ["UTC", ...rawTimeZones.map(({ name }) => name)]
    .map((name) => ({ name, key: inOrder(name) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map(({ name }) => name);
  return names;
}

const offsets = new Map<string, number | undefined>();

/** The offset of `name` from UTC now, in minutes; undefined for a zone the phone does not know. */
export function offsetOf(name: string): number | undefined {
  if (!offsets.has(name)) offsets.set(name, readOffset(name));
  return offsets.get(name);
}

function readOffset(name: string): number | undefined {
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: name, timeZoneName: "longOffset" })
      .formatToParts(new Date())
      .find((candidate) => candidate.type === "timeZoneName")?.value;
    const match = part?.match(/GMT([+-])(\d{2}):(\d{2})/);
    if (!match) return part === "GMT" ? 0 : undefined;
    return (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]));
  } catch {
    return undefined;
  }
}
