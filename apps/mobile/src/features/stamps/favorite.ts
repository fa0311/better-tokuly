import type { QueryClient } from "@tanstack/react-query";
import type { stamp } from "@tokuly/api";
import type { TFunction } from "i18next";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { NS, setFavorite } from "./data";

/**
 * Asks whether a tapped stamp goes into the favourites (or out of them) and does it: the app's
 * way to the web stamp sheet's ♡.
 */
export async function askFavorite(
  t: TFunction<"stamps">,
  queryClient: QueryClient,
  item: stamp.Stamp,
): Promise<void> {
  const ref = item.stampRef;
  if (!ref) return;
  const favorited = !item.favorited;
  const name = ref.name || t("stamp.unnamed");
  const yes = await confirm({
    title: name,
    confirmLabel: favorited ? t("stamp.favorite") : t("stamp.unfavorite"),
  });
  if (!yes) return;
  try {
    await setFavorite(queryClient, ref.id, favorited);
  } catch (error) {
    toast.error(errorMessage(error, { namespace: NS }));
  }
}
