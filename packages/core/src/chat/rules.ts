import * as v from "valibot";
import {
  cleanLine,
  NO_CONTROLS,
  NO_CONTROLS_BUT_BREAKS,
  serverTrim,
  textRule,
} from "../text-rules";

/**
 * The rules of a group's forms as they check them before sending: the
 * server's (chat `content.rs`, `conversations.rs`, `members.rs`), with its
 * reasons as the messages; chat's proto has none of these. Lengths count
 * code points, as the server does.
 */

export const GROUP_NAME_MAX = 50;

/** A group name as stored: 1–50 characters once trimmed, no control characters. */
export const groupNameRule = textRule({
  max: GROUP_NAME_MAX,
  reason: "GROUP_NAME_INVALID",
  required: true,
  pattern: NO_CONTROLS,
});

/** The name a secret group is started with: it may have none. */
export const secretGroupNameRule = textRule({
  max: GROUP_NAME_MAX,
  reason: "GROUP_NAME_INVALID",
  pattern: NO_CONTROLS,
});

/** Which field a refusal of a group's new name is about. */
export const RENAME_FIELD_OF_REASON = { GROUP_NAME_INVALID: "name" } as const;
/** Which field a refusal of the people for a group is about, a new one or one that is there. */
export const MEMBERS_FIELD_OF_REASON = {
  NO_MEMBERS: "members",
  TOO_MANY_MEMBERS: "members",
  NOT_FRIENDS: "members",
  CANNOT_BE_TOGETHER: "members",
} as const;
/** Which field a refusal of a new group is about. */
export const GROUP_FIELD_OF_REASON = {
  ...RENAME_FIELD_OF_REASON,
  ...MEMBERS_FIELD_OF_REASON,
} as const;

export const PERSONA_NAME_MAX = 20;

/** Who somebody is in an anonymous group (`shown.rs`): one word, as others mention it after an `@`. */
export const personaNameRule = textRule({
  max: PERSONA_NAME_MAX,
  reason: "PERSONA_NAME_INVALID",
  required: true,
  pattern: /^[^\s\p{Cc}@＠]*$/u,
});

export const PERSONA_FIELD_OF_REASON = {
  PERSONA_NAME_INVALID: "name",
  PERSONA_NAME_TAKEN: "name",
} as const;

/** What somebody writes to whoever lets them into an anonymous group (`invites.rs`). */
export const JOIN_MESSAGE_MAX = 200;

export const POV_NOTE_MAX = 200;

/** The few words with a request for a photo of now (`pov.rs`). */
export const povNoteRule = textRule({
  max: POV_NOTE_MAX,
  reason: "NOTE_TOO_LONG",
  pattern: NO_CONTROLS_BUT_BREAKS,
});

export const POV_FIELD_OF_REASON = { NOTE_TOO_LONG: "note" } as const;

export const LOCATION_NAME_MAX = 100;

/** What a shared place is called (`messages.rs`). */
export const locationNameRule = textRule({
  max: LOCATION_NAME_MAX,
  reason: "LOCATION_INVALID",
  pattern: NO_CONTROLS,
});

const API_KEY_MIN = 8;
export const API_KEY_MAX = 512;
/** An AI provider's key: printable ASCII without spaces (`check_api_key`). */
export const apiKeyRule = v.pipe(
  v.string(),
  v.transform(serverTrim),
  v.check((key) => key.length >= API_KEY_MIN && key.length <= API_KEY_MAX, "API_KEY_INVALID"),
  v.regex(/^[!-~]*$/, "API_KEY_INVALID"),
);

export const API_KEY_FIELD_OF_REASON = { API_KEY_INVALID: "key" } as const;

export const BOT_INSTRUCTIONS_MAX = 1000;

/** What a conversation asks of Tokuly Bot: up to 1000 characters once trimmed; empty takes it away. */
export const botInstructionsRule = textRule({
  max: BOT_INSTRUCTIONS_MAX,
  reason: "BOT_INSTRUCTIONS_TOO_LONG",
});

export const BOT_MEMORY_MAX = 120;

/** What Tokuly Bot remembers about the person: one line of up to 120 characters. */
export const botMemoryRule = textRule({
  max: BOT_MEMORY_MAX,
  reason: "BOT_MEMORY_TOO_LONG",
  required: "BOT_MEMORY_EMPTY",
  stored: cleanLine,
});

/** Which field a refusal of a note is about. */
export const BOT_MEMORY_FIELD_OF_REASON = {
  BOT_MEMORY_EMPTY: "text",
  BOT_MEMORY_TOO_LONG: "text",
  BOT_MEMORY_NAMES_SOMEONE: "text",
} as const;

export const BOT_INSTRUCTIONS_FIELD_OF_REASON = { BOT_INSTRUCTIONS_TOO_LONG: "text" } as const;

/**
 * The people to add to a group: at least one, and no more than `room` (the
 * places left: `max_group_members` less the members it has, or less the
 * creator for a new group).
 */
export function groupMembersRule<Person>(room: number) {
  return v.pipe(
    v.array(v.custom<Person>(() => true)),
    v.minLength(1, "NO_MEMBERS"),
    v.maxLength(Math.max(room, 0), "TOO_MANY_MEMBERS"),
  );
}

// ───────────── The AI providers of the server (`assist/svc.rs`, `assist/settings.rs`) ─────────────

export const AI_MODEL_MAX = 200;
/** A provider's model; one that is switched on has to have one. */
export const aiModelRule = (enabled: boolean) =>
  textRule({
    max: AI_MODEL_MAX,
    reason: "MODEL_INVALID",
    required: enabled,
    pattern: NO_CONTROLS,
  });

export const AI_BASE_URL_MAX = 500;
/** http(s) without credentials, query or fragment; empty is the provider's own, if it has one. */
export const aiBaseUrlRule = (required: boolean) =>
  v.pipe(
    v.string(),
    v.transform(serverTrim),
    v.check((text) => {
      if (text === "") return !required;
      if (Array.from(text).length > AI_BASE_URL_MAX) return false;
      try {
        const url = new URL(text);
        return (
          /^https?:$/.test(url.protocol) &&
          url.host !== "" &&
          !url.username &&
          !url.password &&
          !/[?#]/.test(text)
        );
      } catch {
        return false;
      }
    }, "BASE_URL_INVALID"),
  );

/** A new key, where the saved one stays if nothing is typed. */
export const newApiKeyRule = v.pipe(
  v.string(),
  v.check((key) => serverTrim(key) === "" || v.is(apiKeyRule, key), "API_KEY_INVALID"),
);
