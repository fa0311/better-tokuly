import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { toast } from "sonner";
import { realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";
import { footprintKeys, regionName } from "./api";
import { CelebrationLayer, celebrate } from "./celebrate";

/** New cells are announced at most this often: a walk uncovers one every minute or so. */
const CELL_TOAST_EVERY_MS = 5 * 60_000;
/** Regions entered together (a country with its prefecture) come one frame each, right after another. */
const LANDED_TOGETHER_MS = 400;
/** The footprint queries are re-read at most this often while cells keep coming in. */
const REFRESH_EVERY_MS = 4_000;

/**
 * Runs while someone is signed in: when the server says they uncovered new
 * cells, the footprint numbers everywhere refresh, the regions entered for the
 * first time are celebrated, those entered at once in one message, and new cells get a (rare) toast that leads to
 * the footprint map.
 */
export default function FootprintsBackground() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { i18n } = useTranslation("footprints");

  useEffect(() => {
    const t = i18n.getFixedT(null, "footprints");
    let pendingCells = 0;
    let lastCellToast = 0;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    let landed: string[] = [];
    let landedTimer: ReturnType<typeof setTimeout> | undefined;

    const onFootprints = () => router.state.location.pathname.startsWith("/footprints");
    const open = {
      label: t("live.open"),
      onClick: () => void router.navigate({ to: "/footprints" }),
    };
    const celebrateLanding = () => {
      const region = landed.join(t("live.regionSeparator"));
      landed = [];
      landedTimer = undefined;
      celebrate(["🎉", "🚩", "✨", "🗺️"]);
      toast.success(t("live.newRegion", { region }), onFootprints() ? {} : { action: open });
    };

    const off = realtime().onFrame((frame) => {
      if (frame.body.case !== "geo" || frame.body.value.event.case !== "footprintProgress") return;
      const progress = frame.body.value.event.value;
      refreshTimer ??= setTimeout(() => {
        refreshTimer = undefined;
        void queryClient.invalidateQueries({ queryKey: footprintKeys.all });
      }, REFRESH_EVERY_MS);

      if (progress.newRegion) {
        landed.push(regionName(progress.newRegion));
        landedTimer ??= setTimeout(celebrateLanding, LANDED_TOGETHER_MS);
      }
      pendingCells += progress.newCells.length;
      // On the footprint page the map itself shows the new cells.
      if (
        pendingCells > 0 &&
        !onFootprints() &&
        !progress.newRegion &&
        Date.now() - lastCellToast >= CELL_TOAST_EVERY_MS
      ) {
        lastCellToast = Date.now();
        toast(t("live.newCells", { count: pendingCells }), { action: open });
        pendingCells = 0;
      }
      if (onFootprints()) pendingCells = 0;
    });
    return () => {
      off();
      clearTimeout(refreshTimer);
      clearTimeout(landedTimer);
    };
  }, [queryClient, router, i18n]);

  return <CelebrationLayer />;
}
