import { useQueryClient } from "@tanstack/react-query";
import { FOOTPRINT_ANSWERS } from "@tokuly/core/footprints/answers";
import { footprintKeys } from "@tokuly/core/footprints/keys";
import { footprintMoments, LANDED_GLYPHS } from "@tokuly/core/footprints/live";
import { footprintsOf, footprintsPath } from "@tokuly/core/map";
import { useGlobalSearchParams, usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import { personBusy } from "#/components/person-busy";
import { openHref } from "#/features/navigation/tabs-under";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { CelebrationLayer, celebrate } from "./celebrate";

/**
 * When the server says that new cells were uncovered, the footprint numbers everywhere are read
 * again, a region entered for the first time is celebrated, and new cells get a (rare) toast that
 * leads to them on the map (`@tokuly/core/footprints/live`).
 */
export default function FootprintsBackground() {
  const queryClient = useQueryClient();
  const asked = footprintsOf(useGlobalSearchParams());
  const mine = usePathname() === "/map" && asked === "me";
  const there = useRef(mine);
  there.current = mine;

  useEffect(() => {
    const moments = footprintMoments({
      i18n,
      busy: personBusy,
      refresh: () => void queryClient.invalidateQueries({ queryKey: footprintKeys.all }),
      say: (line, values) => {
        if (line === "live.newRegion") celebrate(LANDED_GLYPHS);
        const open = () => openHref(footprintsPath());
        say(FOOTPRINT_ANSWERS, line, values, { step: there.current ? undefined : open });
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
  }, [queryClient]);

  return <CelebrationLayer />;
}
