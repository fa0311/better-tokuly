import { create } from "@bufbuild/protobuf";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { expect, it } from "vitest";
import { asksAnother } from "./pay-page";

const of = (developer: string | undefined, trial = false) =>
  create(dev.AppPaymentSchema, { developer: developer ? { id: developer } : undefined, trial });

it("puts a payment before its payer, not before the application's owner who can read it too", () => {
  expect(asksAnother(of("owner"), "owner")).toBe(true);
  expect(asksAnother(of("owner"), "payer")).toBe(false);
  expect(asksAnother(of("owner", true), "owner")).toBe(false);
  // The owner's account is gone, or it is not known yet who is signed in.
  expect(asksAnother(of(undefined), "payer")).toBe(false);
  expect(asksAnother(of(undefined), undefined)).toBe(false);
});
