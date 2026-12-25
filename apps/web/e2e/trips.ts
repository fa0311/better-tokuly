import type { APIRequestContext } from "@playwright/test";
import { type Account, rpc } from "./support";

// Somebody on a trip, for the specs about the map's recaps and its replay of a day.

export const START = { lat: 35.6595, lng: 139.7005 };
const NOTES = "tokuly.notes.v1.NoteService";
const TRIPS = "tokuly.geo.v1.TripService";
/** North, then east: a bent line, not one straight from end to end. */
export const WAY = [0, 1, 2, 3, 4, 5, 6].map((step) => ({
  lat: START.lat + Math.min(step, 3) * 0.004,
  lng: START.lng + Math.max(0, step - 3) * 0.005,
}));

/** They set out, walk the way with a note in the middle, and end the trip. */
export async function travel(request: APIRequestContext, who: Account, text: string) {
  const end = WAY.at(-1) as (typeof WAY)[number];
  const report = (point: (typeof WAY)[number]) =>
    rpc(
      request,
      "tokuly.geo.v1.LocationService/ReportLocations",
      {
        samples: [
          {
            position: point,
            accuracyMeters: 10,
            recordedAt: new Date().toISOString(),
          },
        ],
      },
      who,
    );
  await report(START);
  const { trip } = await rpc<{ trip: { id: string } }>(
    request,
    `${TRIPS}/StartTrip`,
    // Past the end of the way: they do not arrive by themselves.
    {
      destination: { position: { lat: end.lat, lng: end.lng + 0.05 } },
      mode: "TRAVEL_MODE_DRIVE",
    },
    who,
  );
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, who);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, who);
  for (const [step, point] of WAY.entries()) {
    // The server takes one position a second.
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await report(point);
    if (step === 3)
      await rpc(
        request,
        `${NOTES}/CreateNote`,
        { visibility: "VISIBILITY_FRIENDS", text, onMap: true },
        who,
      );
  }
  await rpc(request, `${TRIPS}/EndTrip`, { tripId: trip.id }, who);
}
