import type { APIRequestContext } from "@playwright/test";
import { type Account, rpc } from "./support";

const NOTES = "tokuly.notes.v1.NoteService";

/** A note of `me` and whether they like it, as the server has it. */
export async function likedNote(request: APIRequestContext, me: Account) {
  const { version } = await rpc<{ version: string }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text: "きょうの夕焼けすごい", visibility: "VISIBILITY_FRIENDS" },
    me,
  );
  const liked = async () => {
    const read = await rpc<{ note: { viewer?: { liked?: boolean } } }>(
      request,
      `${NOTES}/GetNote`,
      { noteId: note.id },
      me,
    );
    return read.note.viewer?.liked ?? false;
  };
  return { path: `/notes/${note.id}`, liked };
}
