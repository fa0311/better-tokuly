import type { chat } from "@tokuly/api";
import { type Evidence, evidenceOf } from "@tokuly/secret-talk/evidence";
import { fileNameOf } from "@tokuly/secret-talk/names";
import { uploadPicked } from "#/features/media/upload";
import type { Account } from "#/features/session/account";
import { secretTalks } from "./talk";

/** What a report of a secret talk's message brings, as this phone reads it. */
export const reportEvidence = (message: chat.Message, account: Account): Evidence | undefined =>
  evidenceOf(
    message,
    {
      opened: (conversationId, messageId) =>
        secretTalks.opened(conversationId, messageId, account.userId),
      readFile: (ref) => secretTalks.readFile(ref, account.userId),
    },
    async ({ content, part }, purpose) => {
      const file = { uri: content.uri, name: fileNameOf(part), type: part.contentType };
      return (await uploadPicked(account, purpose, file)).id;
    },
  );
