import type { APIRequestContext } from "@playwright/test";
import { type Account, rpc } from "./support";

const NOTES = "tokuly.notes.v1.NoteService";

/** Writes a note of `me` for their friends, and says its id. */
export async function noteOf(request: APIRequestContext, me: Account, text: string) {
  const { version } = await rpc<{ version: string }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility: "VISIBILITY_FRIENDS" },
    me,
  );
  return note.id;
}

/** A note of `me` and whether they like it, as the server has it. */
export async function likedNote(request: APIRequestContext, me: Account) {
  const noteId = await noteOf(request, me, "きょうの夕焼けすごい");
  const liked = async () => {
    const read = await rpc<{ note: { viewer?: { liked?: boolean } } }>(
      request,
      `${NOTES}/GetNote`,
      { noteId },
      me,
    );
    return read.note.viewer?.liked ?? false;
  };
  return { path: `/notes/${noteId}`, liked };
}
