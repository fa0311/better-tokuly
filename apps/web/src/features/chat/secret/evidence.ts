import type { chat } from "@tokuly/api";
import { type Evidence, evidenceOf } from "@tokuly/secret-talk/evidence";
import { fileNameOf } from "@tokuly/secret-talk/names";
import { uploadAndProcess } from "#/lib/upload";
import { secretTalks } from "./talk";

/** What a report of a secret talk's message brings, as this browser reads it. */
export const reportEvidence = (message: chat.Message, myId: string): Evidence | undefined =>
  evidenceOf(
    message,
    {
      opened: (conversationId, messageId) => secretTalks.opened(conversationId, messageId, myId),
      readFile: (ref) => secretTalks.readFile(ref, myId),
    },
    async ({ content, part }, purpose) => {
      const file = new File([content], fileNameOf(part), { type: part.contentType });
      return (await uploadAndProcess(file, { purpose })).id;
    },
  );
