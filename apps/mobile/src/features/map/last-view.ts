import { type KeptView, keptView } from "@tokuly/core/map";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

/** Where the map was left on this phone. It goes with the account (`lifecycle.ts`), as on the web. */
export const LAST_VIEW_KEY = "map.view";

export const whereItWasLeft = (): string | null => readSecureNow(LAST_VIEW_KEY);

/** Not kept this time, it opens where it was left before: no worse. */
export const keepWhereItIs = (view: KeptView): void =>
  void writeSecure(LAST_VIEW_KEY, keptView(view)).catch(() => {});

export const forgetWhereItWas = (): void => void writeSecure(LAST_VIEW_KEY, null).catch(() => {});
