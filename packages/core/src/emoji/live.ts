import type { QueryClient } from "@tanstack/query-core";
import type { emoji } from "@tokuly/api";
import { followTopic, type TopicConnection } from "../query";
import { emojiKeys } from "./keys";

/** Everyone may follow this topic; it announces each new version of the catalogue. */
const CATALOG_TOPIC = "emoji:catalog";

/** The client's copy of the catalogue: brought up to date, to a `version` or with a read that starts now. */
interface CatalogCopy {
  sync(version?: bigint): Promise<void>;
  syncAfterNow(): Promise<void>;
}

/** Lists drawn from the server, the deck and an emoji's page, which may show what changed in the catalogue. */
const DRAWN = [
  emojiKeys.popular,
  emojiKeys.newest,
  ["emoji", "search"],
  ["emoji", "author"],
  emojiKeys.details,
  emojiKeys.deck,
];

/**
 * Keeps the copy of the catalogue current: at once, whenever the server announces a newer version, and again
 * after the connection was down (what was announced meanwhile was missed). News of the person's own emoji and
 * of the staff's imports and exports is read again too. Until the returned function is called.
 */
export function hearEmoji(
  connection: TopicConnection,
  queryClient: QueryClient,
  copy: CatalogCopy,
): () => void {
  const again = (...keys: readonly (readonly unknown[])[]) => {
    for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey });
  };
  void copy.sync();
  return followTopic(connection, CATALOG_TOPIC, {
    onSubscribed: () => void copy.syncAfterNow(),
    onFrame: ({ body }) => {
      if (body.case !== "emoji") return;
      const { event } = body.value as emoji.EmojiEvent;
      switch (event.case) {
        case "catalogChanged":
          void copy.sync(event.value.version);
          return again(...DRAWN);
        case "submissionUpdated":
          return again(emojiKeys.submissions, emojiKeys.submitter, emojiKeys.details);
        case "importUpdated":
          void queryClient.invalidateQueries({
            queryKey: emojiKeys.adminImport(event.value.id),
            exact: true,
          });
          return again(emojiKeys.adminImports);
        case "exportUpdated":
          return again(emojiKeys.adminExports);
      }
    },
  });
}
