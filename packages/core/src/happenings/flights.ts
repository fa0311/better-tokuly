import type { geo, social, wallet } from "@tokuly/api";
import type { MapEffect } from "../map/effects";
import type { MapFrame } from "../map/sync";
import { serverNow } from "../server/clock";
import { type Flight, type LayerState, takeOff } from "./model";
import { bumpFlight, giftFlight } from "./sources";

/** How often those that wait for a position are looked at again. */
const LOOK_EVERY_MS = 500;

type Told = Flight & Pick<MapEffect & { kind: "flight" }, "gift">;
type FlightBody =
  | { case: "wallet"; value: wallet.WalletEvent }
  | { case: "social"; value: social.SocialEvent }
  | { case: "geo"; value: geo.GeoEvent };

/**
 * What goes from one person to another: a gift the viewer gave or got, a bump of two friends
 * (`takeOff` says when, and whether at all); and the viewer's own steps onto new ground, at their
 * own pin. Told of what is pushed, it says when the map plays what. `stop` when the map is left.
 */
export function mapFlights({
  viewerId,
  people,
  emit,
}: {
  viewerId: string;
  people(): LayerState["people"];
  emit(effect: MapEffect): void;
}): { hear(frame: MapFrame): void; stop(): void } {
  let waiting: Told[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const look = () => {
    clearTimeout(timer);
    const next = takeOff(waiting, { viewerId, now: serverNow(), people: people() });
    waiting = next.waiting;
    for (const { flight, from, to } of next.off)
      emit({ kind: "flight", what: flight.kind, from, to, gift: flight.gift });
    if (waiting.length > 0) timer = setTimeout(look, LOOK_EVERY_MS);
  };
  const wait = (flight: Told) => {
    if (waiting.some(({ id }) => id === flight.id)) return;
    waiting.push(flight);
    look();
  };
  return {
    hear(frame) {
      if (frame.topic) return;
      const body = frame.body as FlightBody;
      if (body.case === "wallet" && body.value.event.case === "balanceChanged") {
        const gift = giftFlight(body.value.event.value.entry, viewerId, serverNow());
        if (!gift) return;
        const way = gift.from === viewerId ? "sent" : "received";
        wait({ ...gift, gift: { way, with: gift.with } });
      } else if (body.case === "social" && body.value.event.case === "friendsBumped") {
        const bump = bumpFlight(body.value.event.value, serverNow());
        // The words are the notification's that comes with it.
        if (bump) wait(bump);
      } else if (body.case === "geo" && body.value.event.case === "footprintProgress") {
        const { newCells, newRegion } = body.value.event.value;
        // The words are the footprints' own (`footprintMoments`).
        if (newRegion || newCells.length > 0)
          emit({ kind: "newGround", region: newRegion !== undefined });
      }
    },
    stop: () => clearTimeout(timer),
  };
}
