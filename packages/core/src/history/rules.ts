import * as v from "valibot";
import { textRule } from "../text-rules";
import { dayRange } from "./dates";

/** The rules of the diary's forms, with the server's reasons (geo `history_svc.rs`). */

export const DAY_MEMO_MAX = 2000;

export const dayMemoRule = textRule({ max: DAY_MEMO_MAX, reason: "TEXT_TOO_LONG" });

/** The last day of a range that starts on `from` (`YYYY-MM-DD`, in `zone`): a day, not before it. */
export const lastDayRule = (from: string, zone: string) =>
  v.pipe(
    v.string(),
    v.check((to) => {
      const start = dayRange(from, zone)?.from;
      const end = dayRange(to, zone)?.to;
      return Boolean(start && end && start < end);
    }, "INVALID_RANGE"),
  );
