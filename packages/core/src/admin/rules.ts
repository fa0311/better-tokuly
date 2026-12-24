import * as v from "valibot";
import { textRule } from "../text-rules";

/**
 * The rules of the staff console's forms, with the server's reasons (the admin crate's `staff.rs`,
 * `announcements.rs`, `flags_svc.rs`, `access_blocks.rs`).
 */

/** What a person is told of an action on them. */
export const ACTION_REASON_MAX = 500;
/** What the staff keeps for itself. */
export const STAFF_NOTE_MAX = 2000;

export const actionReasonRule = (required = true) =>
  textRule({
    max: ACTION_REASON_MAX,
    reason: "REASON_TOO_LONG",
    required: required && "REASON_REQUIRED",
  });
/** `required`: true, or what to say instead of the server's reason. */
export const staffNoteRule = (required: boolean | string = false) =>
  textRule({ max: STAFF_NOTE_MAX, reason: "NOTE_INVALID", required });

/** The id of what is taken down; whether it exists only the server knows. */
export const subjectIdRule = v.pipe(v.string(), v.trim(), v.nonEmpty("SUBJECT_INVALID"));
/** An address, a range or a mail domain; which it is the server reads. */
export const BLOCK_TARGET_MAX = 253;
export const blockTargetRule = textRule({
  max: BLOCK_TARGET_MAX,
  reason: "BLOCK_TARGET_INVALID",
  required: true,
});

// ───────────── Announcements, per language: Japanese is the one there must be ─────────────

export const ANNOUNCEMENT_TITLE_MAX = 120;
export const ANNOUNCEMENT_SUMMARY_MAX = 300;
export const ANNOUNCEMENT_BODY_MAX = 20_000;

export const announcementTitleRule = (required: boolean) =>
  textRule({ max: ANNOUNCEMENT_TITLE_MAX, reason: "TITLE_INVALID", required });
export const announcementSummaryRule = textRule({
  max: ANNOUNCEMENT_SUMMARY_MAX,
  reason: "SUMMARY_TOO_LONG",
});
export const announcementBodyRule = (required: boolean) =>
  textRule({ max: ANNOUNCEMENT_BODY_MAX, reason: "BODY_INVALID", required });

// ───────────── Flags ─────────────

export const FLAG_DESCRIPTION_MAX = 500;
/** 2–64 characters of a-z, 0-9, `_`, `-`, `.`, starting with a letter. */
export const flagNameRule = v.pipe(
  v.string(),
  v.trim(),
  v.regex(/^[a-z][a-z0-9_.-]{1,63}$/, "FLAG_NAME_INVALID"),
);
export const flagDescriptionRule = textRule({
  max: FLAG_DESCRIPTION_MAX,
  reason: "FLAG_DESCRIPTION_TOO_LONG",
});
