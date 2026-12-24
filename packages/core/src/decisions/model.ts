import { admin, toMillis } from "@tokuly/api";

/** The longest appeal, as the server takes it (`crates/admin/src/appeals.rs`). */
export const APPEAL_TEXT_MAX = 2000;

const Kind = admin.ModerationActionKind;

const TITLES: Partial<Record<admin.ModerationActionKind, string>> = {
  [Kind.REMOVE_CONTENT]: "REMOVE_CONTENT",
  [Kind.WARN]: "WARN",
  [Kind.SUSPEND]: "SUSPEND",
  [Kind.BAN]: "BAN",
  [Kind.HOLD]: "HOLD",
  [Kind.MARK_ADULTS_ONLY]: "MARK_ADULTS_ONLY",
};

/** What was decided, as a key of the `decisions` strings. */
export const decisionTitleKey = (decision: Pick<admin.Decision, "kind">) =>
  `kinds.${TITLES[decision.kind] ?? "OTHER"}`;

export const isSuspension = (decision: Pick<admin.Decision, "kind">) =>
  decision.kind === Kind.SUSPEND || decision.kind === Kind.BAN;

/** What it is about is still hidden until somebody on the team has looked at it. */
export const waitsForCheck = (decision: Pick<admin.Decision, "kind" | "undone" | "appeal">) =>
  decision.kind === Kind.HOLD &&
  !decision.undone &&
  decision.appeal?.state !== admin.AppealState.ANSWERED;

/** Where a decision stands: a key of `decisions:states`. */
export type DecisionState =
  | "appealable"
  | "sent"
  | "inReview"
  | "upheld"
  | "reversed"
  | "changed"
  | "released"
  | "undone"
  | "tooLate"
  | "final";

export function decisionState(decision: admin.Decision, nowMs = Date.now()): DecisionState {
  const { appeal } = decision;
  if (appeal) {
    if (appeal.state === admin.AppealState.ANSWERED) {
      if (appeal.outcome === admin.AppealOutcome.REVERSED) return "reversed";
      return appeal.outcome === admin.AppealOutcome.CHANGED ? "changed" : "upheld";
    }
    return appeal.state === admin.AppealState.IN_REVIEW ? "inReview" : "sent";
  }
  if (decision.undone) return decision.kind === Kind.HOLD ? "released" : "undone";
  if (!decision.appealUntil) return "final";
  // The page may have been open past the end: the clock, not only what was read.
  return decision.canAppeal && toMillis(decision.appealUntil) > nowMs ? "appealable" : "tooLate";
}
