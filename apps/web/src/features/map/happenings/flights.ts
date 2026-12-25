import type { common } from "@tokuly/api";
import { bumpFlight, type Flight, giftFlight, takeOff } from "@tokuly/core/happenings";
import { serverNow } from "@tokuly/core/server/clock";
import { useEffect } from "react";
import { useNameOf } from "#/components/identity";
import { realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { emitEffect } from "../effects";
import { useHappenings } from "../happenings-store";

/** How often those that wait for a position are looked at again. */
const LOOK_EVERY_MS = 500;

/** `said`: only what no notification says already. */
type Told = Flight & { said?: { user: common.UserSummary; words: string } };

/**
 * What goes from one person to another: a gift the viewer gave or got, a bump
 * of two friends (`takeOff` says when, and whether at all); and the viewer's
 * own steps onto new ground, at their own pin. The effects layer plays them.
 */
export function Flights() {
  const nameOf = useNameOf();
  const { i18n } = useTranslation("map");
  const viewerId = useMe()?.user?.id ?? "";

  useEffect(() => {
    const t = i18n.getFixedT(null, "map");
    let waiting: Told[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = () => {
      clearTimeout(timer);
      const { people } = useHappenings.getState().layer;
      const next = takeOff(waiting, { viewerId, now: serverNow(), people });
      waiting = next.waiting;
      for (const { flight, from, to } of next.off)
        emitEffect({ kind: "flight", what: flight.kind, from, to, said: flight.said });
      if (waiting.length > 0) timer = setTimeout(look, LOOK_EVERY_MS);
    };
    const wait = (flight: Told) => {
      if (waiting.some(({ id }) => id === flight.id)) return;
      waiting.push(flight);
      look();
    };
    const off = realtime().onFrame(({ topic, body }) => {
      if (topic) return;
      if (body.case === "wallet" && body.value.event.case === "balanceChanged") {
        const gift = giftFlight(body.value.event.value.entry, viewerId, serverNow());
        if (!gift) return;
        const way = gift.from === viewerId ? "sent" : "received";
        const words = t(`happenings.gift.${way}`, { name: nameOf({ user: gift.with }) });
        wait({ ...gift, said: { user: gift.with, words } });
      } else if (body.case === "social" && body.value.event.case === "friendsBumped") {
        const bump = bumpFlight(body.value.event.value, serverNow());
        // The words are the notification's that comes with it.
        if (bump) wait(bump);
      } else if (body.case === "geo" && body.value.event.case === "footprintProgress") {
        const { newCells, newRegion } = body.value.event.value;
        // The words are the footprints' own (`FootprintsBackground`).
        if (newRegion || newCells.length > 0)
          emitEffect({ kind: "newGround", region: newRegion !== undefined });
      }
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, [viewerId, i18n]);
  return null;
}
