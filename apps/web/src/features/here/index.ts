/**
 * "I'm here": one form for what is left at a place, which becomes a check-in, a note, a drop, or
 * several of them (`docs/develop/ui.md`).
 *
 *   openHere({ kind: "drop", spot: { placeId, name, lat, lng } });   // at a place
 *   openHere({ kind: "checkIn" });                                   // where the device is
 */
export { type HereContext, openHere } from "./store";
