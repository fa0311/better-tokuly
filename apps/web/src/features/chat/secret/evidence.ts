import type { chat } from "@tokuly/api";
import { type Evidence, evidenceOf } from "@tokuly/secret-talk/evidence";
import { fileNameOf } from "@tokuly/secret-talk/names";
import { uploadAndProcess } from "#/lib/upload";
import { secretTalks } from "./talk";

/** The files of a secret talk's message for a report of it, as this browser decrypts them. */
export const reportedFiles = (message: chat.Message, myId: string): Evidence | undefined =>
  evidenceOf(
    message,
    (ref) => secretTalks.readFile(ref, myId),
    async ({ content, part }, purpose) => {
      const file = new File([content as Uint8Array<ArrayBuffer>], fileNameOf(part), {
        type: part.contentType,
      });
      return (await uploadAndProcess(file, { purpose })).id;
    },
  );
