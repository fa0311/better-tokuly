import { admin, toMillis } from "@tokuly/api";
import { SUSPENSION_PRESETS } from "../ui/duration";

const Kind = admin.ModerationActionKind;

/**
 * What an appealed decision can be changed to, by the server's rules (`Verdict` in
 * `crates/admin/src/appeals.rs`): a warning in place of anything harsher, or a suspension shorter
 * than the one in force. `seconds` are the lengths on offer, counted from the start of the original.
 */
export function changesOf(
  appeal: Pick<admin.Appeal, "action" | "suspensionInForce">,
  nowMs = Date.now(),
): { warn: boolean; seconds: number[] } {
  const action = appeal.action;
  if (action?.kind === Kind.REMOVE_CONTENT) return { warn: true, seconds: [] };
  if (!action || (action.kind !== Kind.SUSPEND && action.kind !== Kind.BAN))
    return { warn: false, seconds: [] };
  if (!appeal.suspensionInForce) return { warn: false, seconds: [] };
  const start = toMillis(action.createdAt);
  const end = action.expiresAt ? toMillis(action.expiresAt) : Number.POSITIVE_INFINITY;
  return {
    warn: true,
    seconds: SUSPENSION_PRESETS.filter((seconds) => {
      const until = start + seconds * 1000;
      return until > nowMs && until < end;
    }),
  };
}
