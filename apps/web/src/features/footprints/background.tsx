import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { FOOTPRINT_ANSWERS } from "@tokuly/core/footprints/answers";
import { footprintMoments, LANDED_GLYPHS } from "@tokuly/core/footprints/live";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { footprintKeys } from "./api";
import { CelebrationLayer, celebrate } from "./celebrate";

/**
 * Runs while someone is signed in: when the server says they uncovered new cells, the footprint
 * numbers everywhere refresh, a region entered for the first time is celebrated, and new cells get
 * a (rare) toast that leads to the footprint map (`@tokuly/core/footprints/live`).
 */
export default function FootprintsBackground() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { i18n } = useTranslation("footprints");

  useEffect(() => {
    const onFootprints = () => router.state.location.pathname.startsWith("/footprints");
    const moments = footprintMoments({
      i18n,
      onFootprints,
      refresh: () => void queryClient.invalidateQueries({ queryKey: footprintKeys.all }),
      say: (line, values) => {
        if (line === "live.newRegion") celebrate(LANDED_GLYPHS);
        const open = () => void router.navigate({ to: "/footprints" });
        say(FOOTPRINT_ANSWERS, line, values, { step: onFootprints() ? undefined : open });
      },
    });
    const off = realtime().onFrame(({ body }) => {
      if (body.case === "geo" && body.value.event.case === "footprintProgress")
        moments.apply(body.value.event.value);
    });
    return () => {
      off();
      moments.stop();
    };
  }, [queryClient, router, i18n]);

  return <CelebrationLayer />;
}
