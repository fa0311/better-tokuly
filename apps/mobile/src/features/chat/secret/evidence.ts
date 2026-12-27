import type { chat } from "@tokuly/api";
import { type Evidence, evidenceOf } from "@tokuly/secret-talk/evidence";
import { fileNameOf } from "@tokuly/secret-talk/names";
import { uploadPicked } from "#/features/media/upload";
import type { Account } from "#/features/session/account";
import { addressOf, releaseFile } from "./shown-files";
import { secretTalks } from "./talk";

/** The files of a secret talk's message for a report of it, as this phone decrypts them. */
export const reportedFiles = (message: chat.Message, account: Account): Evidence | undefined =>
  evidenceOf(
    message,
    (ref) => secretTalks.readFile(ref, account.userId),
    async ({ content, part }, purpose) => {
      const uri = await addressOf(content, part);
      try {
        const file = { uri, name: fileNameOf(part), type: part.contentType };
        return (await uploadPicked(account, purpose, file)).id;
      } finally {
        releaseFile(uri);
      }
    },
  );
