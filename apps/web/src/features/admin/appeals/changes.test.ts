import { create } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { admin } from "@tokuly/api";
import { expect, it } from "vitest";
import { changesOf } from "./changes";

const Kind = admin.ModerationActionKind;
const DAY = 86_400_000;
const START = 1_800_000_000_000;

const appeal = (kind: admin.ModerationActionKind, days?: number, suspensionInForce = true) =>
  create(admin.AppealSchema, {
    suspensionInForce,
    action: {
      kind,
      createdAt: timestampFromMs(START),
      expiresAt: days ? timestampFromMs(START + days * DAY) : undefined,
    },
  });

it("offers only what is milder and still ahead", () => {
  const days = (seconds: number[]) => seconds.map((value) => value / 86_400);
  const suspended = changesOf(appeal(Kind.SUSPEND, 30), START + 2 * DAY);
  expect(suspended.warn).toBe(true);
  expect(days(suspended.seconds)).toEqual([3, 7, 14]);
  expect(days(changesOf(appeal(Kind.BAN), START + 40 * DAY).seconds)).toEqual([90, 365]);
});

it("offers a warning for a removal, and nothing for a warning, a hold or a suspension that is over", () => {
  expect(changesOf(appeal(Kind.REMOVE_CONTENT), START)).toEqual({ warn: true, seconds: [] });
  for (const other of [appeal(Kind.WARN), appeal(Kind.HOLD), appeal(Kind.SUSPEND, 30, false)])
    expect(changesOf(other, START)).toEqual({ warn: false, seconds: [] });
});
