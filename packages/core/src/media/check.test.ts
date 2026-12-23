import { create, media } from "@tokuly/api";
import { expect, it } from "vitest";
import { beingChecked } from "./check";

const { PROCESSING, READY, FAILED } = media.AssetStatus;
const asset = (status: media.AssetStatus, progress: number, held = false) =>
  create(media.AssetSchema, { status, progress, held });

it("is being checked once its files are made, and while it is withheld", () => {
  expect(beingChecked(asset(PROCESSING, 99))).toBe(true);
  expect(beingChecked(asset(PROCESSING, 99, true))).toBe(true);
  expect(beingChecked(asset(READY, 100, true))).toBe(true);
});

it("is not while it is made, once it is shown, or when it failed", () => {
  expect(beingChecked(undefined)).toBe(false);
  expect(beingChecked(asset(PROCESSING, 60))).toBe(false);
  expect(beingChecked(asset(READY, 100))).toBe(false);
  expect(beingChecked(asset(FAILED, 99))).toBe(false);
});
