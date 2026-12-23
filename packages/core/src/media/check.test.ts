import { create, media } from "@tokuly/api";
import { expect, it } from "vitest";
import { beingChecked } from "./check";

const { UNSPECIFIED, WAITING, WITHHELD } = media.AssetCheck;
const { PROCESSING, READY } = media.AssetStatus;
const asset = (status: media.AssetStatus, check: media.AssetCheck) =>
  create(media.AssetSchema, { status, check, progress: 99 });

it("is being checked while it waits for that and while it is withheld, used or not", () => {
  expect(beingChecked(asset(PROCESSING, WAITING))).toBe(true);
  expect(beingChecked(asset(PROCESSING, WITHHELD))).toBe(true);
  expect(beingChecked(asset(READY, WITHHELD))).toBe(true);
});

it("is not where the server says nothing of it, however far its files are", () => {
  expect(beingChecked(undefined)).toBe(false);
  expect(beingChecked(asset(PROCESSING, UNSPECIFIED))).toBe(false);
  expect(beingChecked(asset(READY, UNSPECIFIED))).toBe(false);
});
