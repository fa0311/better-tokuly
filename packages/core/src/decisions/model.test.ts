import { create } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { admin, Code, ConnectError, common, identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  contentReturnKey,
  decisionState,
  decisionTitleKey,
  suspendedAccountOf,
  waitsForCheck,
} from ".";

const NOW = 1_800_000_000_000;
const at = timestampFromMs;
const decision = (fields: Parameters<typeof create<typeof admin.DecisionSchema>>[1] = {}) =>
  create(admin.DecisionSchema, {
    kind: admin.ModerationActionKind.WARN,
    appealUntil: at(NOW + 1000),
    canAppeal: true,
    ...fields,
  });
const answered = (outcome: admin.AppealOutcome) =>
  decision({ canAppeal: false, appeal: { state: admin.AppealState.ANSWERED, outcome } });

describe("where a decision stands", () => {
  it("can be appealed until its time is over, once", () => {
    expect(decisionState(decision(), NOW)).toBe("appealable");
    expect(decisionState(decision(), NOW + 2000)).toBe("tooLate");
    expect(decisionState(decision({ canAppeal: false }), NOW)).toBe("tooLate");
    expect(decisionState(decision({ appealUntil: undefined, canAppeal: false }), NOW)).toBe(
      "final",
    );
  });

  it("follows the appeal", () => {
    const sent = decision({ canAppeal: false, appeal: { state: admin.AppealState.SENT } });
    expect(decisionState(sent, NOW)).toBe("sent");
    sent.appeal!.state = admin.AppealState.IN_REVIEW;
    expect(decisionState(sent, NOW)).toBe("inReview");
    expect(decisionState(answered(admin.AppealOutcome.UPHELD), NOW)).toBe("upheld");
    expect(decisionState(answered(admin.AppealOutcome.REVERSED), NOW)).toBe("reversed");
    expect(decisionState(answered(admin.AppealOutcome.CHANGED), NOW)).toBe("changed");
  });

  it("says when a withheld upload was released without an appeal", () => {
    const kind = admin.ModerationActionKind.HOLD;
    expect(decisionState(decision({ kind, undone: true, canAppeal: false }), NOW)).toBe("released");
    expect(decisionState(decision({ undone: true, canAppeal: false }), NOW)).toBe("undone");
  });

  it("says that an upload waits for a check only until somebody looked", () => {
    const kind = admin.ModerationActionKind.HOLD;
    const { SENT, ANSWERED } = admin.AppealState;
    expect(waitsForCheck(decision({ kind }))).toBe(true);
    expect(waitsForCheck(decision({ kind, appeal: { state: SENT } }))).toBe(true);
    expect(waitsForCheck(decision({ kind, appeal: { state: ANSWERED } }))).toBe(false);
    expect(waitsForCheck(decision({ kind, undone: true }))).toBe(false);
    expect(waitsForCheck(decision())).toBe(false);
  });
});

it("says what becomes of the content, and what it waits for", () => {
  const { UNSPECIFIED, SHOWN_AGAIN, WAITS, NEVER } = admin.ContentReturn;
  const key = (
    contentReturn: admin.ContentReturn,
    contentStandsOn = common.SubjectType.UNSPECIFIED,
  ) => contentReturnKey({ contentReturn, contentStandsOn });
  expect(key(UNSPECIFIED)).toBeUndefined();
  expect(key(SHOWN_AGAIN)).toBe("shownAgain");
  expect(key(WAITS)).toBe("waitsForDecision");
  expect(key(WAITS, common.SubjectType.RECEIVED_QUESTION)).toBe("waitsForQuestion");
  expect(key(WAITS, common.SubjectType.NOTE)).toBe("waitsForPost");
  expect(key(NEVER)).toBe("never");
});

it("names a kind it does not know in general words", () => {
  expect(decisionTitleKey({ kind: 99 as admin.ModerationActionKind })).toBe("kinds.OTHER");
});

it("finds the suspended account of a refused sign-in", () => {
  const refused = new ConnectError("banned", Code.PermissionDenied, undefined, [
    { desc: identity.AccountSuspendedSchema, value: { appealToken: "sealed", handle: "sakura" } },
  ]);
  // Details to send are read back as the client receives them.
  const received = new ConnectError("banned", Code.PermissionDenied);
  received.details = refused.details;
  expect(suspendedAccountOf(received)).toMatchObject({ appealToken: "sealed", handle: "sakura" });
  expect(suspendedAccountOf(new ConnectError("banned", Code.PermissionDenied))).toBeUndefined();
  expect(suspendedAccountOf(new Error("offline"))).toBeUndefined();
});
