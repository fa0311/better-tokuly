import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { FOOTPRINT_ANSWERS } from "@tokuly/core/footprints/answers";
import { footprintMoments, LANDED_GLYPHS } from "@tokuly/core/footprints/live";
import { footprintsOf } from "@tokuly/core/map";
import { useEffect } from "react";
import i18n from "#/lib/i18n";
import { personBusy } from "#/lib/person-busy";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { footprintKeys } from "./api";
import { CelebrationLayer, celebrate } from "./celebrate";

/**
 * Runs while someone is signed in: when the server says they uncovered new cells, the footprint
 * numbers everywhere refresh, a region entered for the first time is celebrated, and new cells get
 * a (rare) toast that leads to them on the map (`@tokuly/core/footprints/live`).
 */
export default function FootprintsBackground() {
  const queryClient = useQueryClient();
  const router = useRouter();
  // Its words, for what the effect says.
  useTranslation("footprints");

  useEffect(() => {
    const moments = footprintMoments({
      i18n,
      busy: personBusy,
      refresh: () => void queryClient.invalidateQueries({ queryKey: footprintKeys.all }),
      say: (line, values) => {
        if (line === "live.newRegion") celebrate(LANDED_GLYPHS);
        const { pathname, search } = router.state.location;
        const there = pathname === "/map" && footprintsOf(search) === "me";
        const open = () => void router.navigate({ to: "/map", search: { footprints: "me" } });
        say(FOOTPRINT_ANSWERS, line, values, { step: there ? undefined : open });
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
  }, [queryClient, router]);

  return <CelebrationLayer />;
}
