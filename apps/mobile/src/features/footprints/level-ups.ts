import type { geo } from "@tokuly/api";
import { FOOTPRINT_ANSWERS } from "@tokuly/core/footprints/answers";
import { LEVEL_GLYPHS, newLevels, SeenLevelsSchema } from "@tokuly/core/footprints/level-ups";
import { fromKeptText, toKeptText } from "@tokuly/core/query";
import { useEffect } from "react";
import * as v from "valibot";
import { currentAccount, isActive } from "#/features/session/account";
import { readKeptLevels, writeKeptLevels } from "#/features/session/kept";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { celebrate } from "./celebrate";

/** Celebrates the levels the account reached since it last looked at its footprints, once each. */
export function useNewLevels(stats: geo.GetFootprintStatsResponse | undefined): void {
  useEffect(() => {
    if (stats) void tell(stats);
  }, [stats]);
}

/** One after the other: the numbers read twice in a row are not told twice. */
let last: Promise<void> = Promise.resolve();
const tell = (stats: geo.GetFootprintStatsResponse) => (last = last.then(() => tellNow(stats)));

async function tellNow(stats: geo.GetFootprintStatsResponse) {
  const account = currentAccount();
  if (!account) return;
  const text = await readKeptLevels(account.sessionId);
  if (!isActive(account)) return;
  const kept = v.safeParse(SeenLevelsSchema, text ? fromKeptText(text) : null);
  const { lines, seen } = newLevels(
    account.userId,
    stats,
    kept.success ? kept.output : null,
    i18n.language,
  );
  writeKeptLevels(account.sessionId, toKeptText(seen));
  if (lines.length === 0) return;
  celebrate(LEVEL_GLYPHS);
  for (const line of lines) say(FOOTPRINT_ANSWERS, line.say, line.values);
}
