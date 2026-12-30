import { Code, errorReason, geo, isApiError } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { regionName } from "./keys";
import { formatPercent } from "./levels";

/*
 * あしあと as the layer of the live map (`footprintsPath` of `../map/address`): what the bar says of
 * one person's fog, one's own or somebody's. What it says of everyone's ground is `turfNote`.
 */

/** The server would not show someone's footprints to this viewer (their setting, a block, ghost mode). */
export const footprintsWithheld = (error: unknown): boolean =>
  errorReason(error) === "FOOTPRINTS_PRIVATE" ||
  (isApiError(error) && error.code === Code.PermissionDenied);

/** The person is not there (any more), or not for this viewer. */
export const personGone = (error: unknown): boolean =>
  errorReason(error) === "USER_NOT_FOUND" || (isApiError(error) && error.code === Code.NotFound);

/** The region numbers open on: the prefecture somebody knows best, else their best country. */
export const topRegion = (regions: readonly geo.RegionStat[] = []): geo.RegionStat | undefined =>
  regions.find(({ region }) => region?.kind === geo.RegionKind.ADMIN1) ?? regions[0];

/** Where the map is asked for its region: to about ten kilometres, so that small moves ask nothing. */
export const regionSpot = ({ lat, lng }: { lat: number; lng: number }) => ({
  lat: Number(lat.toFixed(1)),
  lng: Number(lng.toFixed(1)),
});

/** The error the layer's bar speaks of, and whose footprints it is about. */
export interface LayerFailure {
  of: string;
  error: unknown;
}

export const NO_FAILURE: LayerFailure = { of: "", error: null };

/**
 * What the bar speaks of now. The map that moved on asks for another part, which is another read: while
 * that is on its way the failure of the part before stands, and with it the button for another try. Of
 * somebody else's footprints it says nothing. The same object while nothing changed.
 */
export function layerFailure(
  before: LayerFailure,
  read: { error: unknown; isPending: boolean; isPlaceholderData: boolean },
  of: string,
): LayerFailure {
  const same = before.of === of;
  const waits = read.isPending || read.isPlaceholderData;
  const error = read.error ?? (waits && same ? before.error : null);
  return same && error === before.error ? before : { of, error };
}

export type FogNote =
  "offline" | "gone" | "withheld" | "failed" | "loading" | "truncated" | "empty" | "shown";

/** What there is to say of the cells the map shows. */
export function fogNote(
  cells: Pick<geo.GetCellsResponse, "cells" | "truncated"> | undefined,
  { online, error }: { online: boolean; error: unknown },
): FogNote {
  if (!online) return "offline";
  if (personGone(error)) return "gone";
  if (footprintsWithheld(error)) return "withheld";
  if (error) return "failed";
  if (!cells) return "loading";
  if (cells.truncated) return "truncated";
  return cells.cells.length > 0 ? "shown" : "empty";
}

/**
 * The bar's one line: how much of the region under the middle of the map (`here`) is uncovered, and
 * how many cells the map shows. Without a connection the bar says so in its place; what failed is in
 * the words of the error (`failed`).
 */
export function fogLine(
  { language, t }: Pick<I18n, "language" | "t">,
  note: FogNote,
  {
    count,
    name = "",
    here,
    failed,
  }: { count: number; name?: string; here?: geo.RegionStat; failed?: string },
): string | undefined {
  const say = (key: string, values?: object): string => t(`footprints:${key}`, { ...values });
  switch (note) {
    case "offline":
      return undefined;
    case "gone":
      return t("common:state.gone");
    case "withheld":
      return say("friend.privateTitle", { name });
    case "failed":
      return failed;
    case "loading":
      return say("map.loading");
  }
  const cells = {
    truncated: say("map.truncated"),
    empty: say("map.noneHere"),
    shown: say("map.cellsHere", { count }),
  }[note];
  return here?.region
    ? `${regionName(here.region, language)} ${formatPercent(here.percent)} · ${cells}`
    : cells;
}
