import { common } from "@tokuly/api";
import type { Audience } from "@tokuly/core/notes";
import * as v from "valibot";
import { loadDraft, loadDraftSet, saveDraft as save } from "#/lib/drafts";
import { useKept } from "#/lib/use-draft";

/**
 * What is kept of a note that was started and not posted: its words, with the account's other drafts
 * (`#/lib/drafts`), and what was set for it. Uploads are not kept: they would be gone by the time the
 * draft is opened again.
 */
export interface Draft extends v.InferOutput<typeof SetSchema> {
  text: string;
  audience?: Audience;
}

const VisibilitySchema = v.custom<common.Visibility>(
  (value) => typeof value === "number" && value in common.Visibility,
);

const SetSchema = v.object({
  /** Drafts kept before audiences had circles and named people. */
  visibility: v.fallback(v.optional(VisibilitySchema), undefined),
  audience: v.fallback(
    v.optional(
      v.object({
        visibility: VisibilitySchema,
        circleId: v.optional(v.string()),
        directUserIds: v.optional(v.array(v.string())),
        direct: v.optional(v.boolean()),
      }),
    ),
    undefined,
  ),
  contentWarning: v.fallback(v.optional(v.boolean()), undefined),
  contentWarningText: v.fallback(v.optional(v.string()), undefined),
  adultsOnly: v.fallback(v.optional(v.boolean()), undefined),
  /** What the words become, of the form for "I'm here". */
  kinds: v.fallback(v.optional(v.array(v.string())), undefined),
});

/** What is kept of the note under `key`, as it is now; a composer starts from it. */
export function useNoteDraft(userId: string, key: string): Draft | undefined {
  const [text, before]: [string, unknown] = JSON.parse(
    useKept(() => JSON.stringify([loadDraft(userId, key), loadDraftSet(userId, key) ?? null])),
  );
  if (!text) return undefined;
  const set = v.safeParse(SetSchema, before);
  return { ...(set.success ? set.output : {}), text };
}

/** Keeps a draft, or forgets it when there is nothing worth keeping. */
export const saveDraft = (userId: string, key: string, { text, ...set }: Draft): void =>
  save(userId, key, text, set);

export const discardDraft = (userId: string, key: string): void => save(userId, key, "");
