import type { QueryClient } from "@tanstack/query-core";
import { notes } from "@tokuly/api";
import type { ClientSource } from "../query";
import { listKeys, notesKeys } from "./keys";

type Antennas = ClientSource<typeof notes.AntennaService>;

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

export const antennaQueries = {
  /** The viewer's antennas. */
  mine: (client: Antennas) => ({
    queryKey: listKeys.antennas,
    queryFn: async () => (await client().listAntennas({})).antennas,
  }),
  antenna: (client: Antennas, antennaId: string) => ({
    queryKey: listKeys.antenna(antennaId),
    queryFn: async () => (await client().getAntenna({ antennaId })).antenna ?? null,
  }),
};

/** An antenna was made or changed: it is shown as the server keeps it, and what it collected is read again. */
export async function storeAntenna(
  queryClient: QueryClient,
  antenna: notes.Antenna,
): Promise<void> {
  queryClient.setQueryData(listKeys.antenna(antenna.id), antenna);
  void queryClient.resetQueries({
    queryKey: notesKeys.timeline({ kind: "antenna", antennaId: antenna.id }),
  });
  await queryClient.invalidateQueries({ queryKey: listKeys.antennas, exact: true });
}

/** An antenna was deleted. */
export async function dropAntenna(queryClient: QueryClient, antennaId: string): Promise<void> {
  queryClient.removeQueries({ queryKey: listKeys.antenna(antennaId) });
  await queryClient.invalidateQueries({ queryKey: listKeys.antennas, exact: true });
}
