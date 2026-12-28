import { useQueryClient } from "@tanstack/react-query";
import { FOOTPRINT_ANSWERS } from "@tokuly/core/footprints/answers";
import { footprintKeys } from "@tokuly/core/footprints/keys";
import { footprintMoments, LANDED_GLYPHS } from "@tokuly/core/footprints/live";
import { usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import { openHref } from "#/features/navigation/tabs-under";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { CelebrationLayer, celebrate } from "./celebrate";

/**
 * When the server says that new cells were uncovered, the footprint numbers everywhere are read
 * again, a region entered for the first time is celebrated, and new cells get a (rare) toast that
 * leads to the footprint map (`@tokuly/core/footprints/live`).
 */
export default function FootprintsBackground() {
  const queryClient = useQueryClient();
  const path = useRef("");
  path.current = usePathname();

  useEffect(() => {
    const onFootprints = () => path.current.startsWith("/footprints");
    const moments = footprintMoments({
      i18n,
      onFootprints,
      refresh: () => void queryClient.invalidateQueries({ queryKey: footprintKeys.all }),
      say: (line, values) => {
        if (line === "live.newRegion") celebrate(LANDED_GLYPHS);
        const open = () => openHref("/footprints");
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
  }, [queryClient]);

  return <CelebrationLayer />;
}
