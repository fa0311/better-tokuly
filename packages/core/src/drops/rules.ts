import { geo, maxItems } from "@tokuly/api";

/** The rules of the form that leaves a drop, with the server's reasons (geo `drops.rs`). */

export const DROP_TEXT_MAX = 500;
export const DROP_PICTURES_MAX =
  maxItems(geo.CreateDropRequestSchema, "pictureAssetIds") ?? Number.POSITIVE_INFINITY;
export const DROP_PEOPLE_MAX =
  maxItems(geo.CreateDropRequestSchema, "peopleIds") ?? Number.POSITIVE_INFINITY;
