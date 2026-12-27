import { geo, maxItems } from "@tokuly/api";
import { textRule } from "../text-rules";

/** The rules of the form that leaves a drop, with the server's reasons (geo `drops.rs`). */

export const DROP_TEXT_MAX = 500;
export const DROP_PICTURES_MAX =
  maxItems(geo.CreateDropRequestSchema, "pictureAssetIds") ?? Number.POSITIVE_INFINITY;
export const DROP_PEOPLE_MAX =
  maxItems(geo.CreateDropRequestSchema, "peopleIds") ?? Number.POSITIVE_INFINITY;

export const dropTextRule = textRule({ max: DROP_TEXT_MAX, reason: "TEXT_TOO_LONG" });

/** Which field a refusal of the server is about. */
export const DROP_FIELD_OF_REASON = {
  TEXT_TOO_LONG: "text",
  CIRCLE_NOT_FOUND: "circleId",
} as const;
