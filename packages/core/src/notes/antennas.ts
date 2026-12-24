import { notes } from "@tokuly/api";

/** Antennas one person may have (the server's `MAX_ANTENNAS`). */
export const ANTENNAS_MAX = 5;

/** Whose notes an antenna listens to, in the order they are offered; `key` names the string. */
export const ANTENNA_SOURCES = [
  { value: notes.AntennaSource.EVERYONE, key: "everyone" },
  { value: notes.AntennaSource.FOLLOWING, key: "following" },
  { value: notes.AntennaSource.LIST, key: "list" },
  { value: notes.AntennaSource.USERS, key: "users" },
] as const;

export function antennaSourceKey(
  source: notes.AntennaSource,
): (typeof ANTENNA_SOURCES)[number]["key"] {
  return ANTENNA_SOURCES.find((item) => item.value === source)?.key ?? "everyone";
}

/** The words an antenna looks for: all of a group, any of the groups. Empty when it takes every note. */
export function antennaWords(antenna: Pick<notes.Antenna, "keywords">): string {
  return antenna.keywords.map((group) => group.words.join(" + ")).join(" / ");
}
