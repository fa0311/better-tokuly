import type { geo } from "@tokuly/api";
import { audienceOf, PLACE_FOR } from "../audience";
import { mayNamePlace } from "../places/naming";
import { type Offers, offers, type Surface } from "./offers";
import type { Client, Said } from "./subjects";

/** What can be done at a place, as this viewer sees it and stands to it. */
export const placeOffers = (
  place: geo.Place,
  { viewerId, own }: { viewerId: string | undefined; own: Said["place"]["own"] },
  where: { surface: Extract<Surface, "mapCard" | "placePage">; client: Client },
): Offers =>
  offers(
    "place",
    { id: place.id },
    {
      named: mayNamePlace(place, viewerId),
      mine: place.ownerId === viewerId,
      shared: audienceOf(PLACE_FOR, place.visibility) !== "private",
      favorite: place.favorite,
      own,
    },
    where,
  );
