import { common, type live } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { canMention, chatLineRights } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNameOf } from "#/components/identity";
import { copyLine, type LineAction, type LineMenuContent } from "#/components/message";
import { toast } from "#/components/toast";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { chatClient } from "./data";
import { RestrictSheet } from "./restrict-sheet";

/**
 * What the viewer can do to the lines of a stream's chat, as on the web: answer their author, copy,
 * report, and — for those who may, by the same rules as the server — pin or delete them, time their
 * author out or ban them.
 */
export function useChatActions({
  stream,
  selfId,
  onMention,
}: {
  stream: live.Stream;
  selfId: string | undefined;
  /** Puts the author's handle in the field; left out where nothing can be written. */
  onMention?(message: live.ChatMessage): void;
}): { menuOf(message: live.ChatMessage): LineMenuContent; sheets: ReactNode } {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const [reporting, setReporting] = useState<Subject | null>(null);
  const [restricting, setRestricting] = useState<common.UserSummary | null>(null);
  const viewer = stream.viewer;
  return {
    menuOf: (message) => {
      const author = message.author?.user;
      const own = author !== undefined && author.id === selfId;
      const rights = chatLineRights(message, viewer, selfId);
      const offered: (LineAction | false | undefined)[] = [
        onMention &&
          canMention(message) &&
          !own && { key: "reply", onPress: () => onMention(message) },
        ...copyLine(message.text),
        rights.pin && {
          key: "pin",
          onPress: () =>
            void moderate(
              () => chatClient().pinChatMessage({ messageId: message.id }),
              () => say(LIVE_ANSWERS, "chat.pinned"),
            ),
        },
        !own &&
          !viewer?.isOwner && {
            key: "report",
            onPress: () =>
              setReporting({ type: common.SubjectType.LIVE_CHAT_MESSAGE, id: message.id }),
          },
        rights.restrict && author && { key: "restrict", onPress: () => setRestricting(author) },
        rights.delete && {
          key: "delete",
          onPress: () =>
            void moderate(
              () => chatClient().deleteChatMessage({ messageId: message.id }),
              () => say(LIVE_ANSWERS, "chat.deleted"),
            ),
        },
      ];
      return {
        id: message.id,
        title: t("chat.actionsTitle", { name: nameOf({ author: message.author }) }),
        actions: offered.filter((action) => action !== false && action !== undefined),
      };
    },
    sheets: (
      <>
        {restricting && (
          <RestrictSheet
            channelId={stream.summary?.channel?.id ?? ""}
            user={restricting}
            onClose={() => setRestricting(null)}
          />
        )}
        <ReportSheet subject={reporting} onClose={() => setReporting(null)} />
      </>
    ),
  };
}

/** Pins or deletes a line; the push brings the change to every screen, this one included. */
async function moderate(work: () => Promise<unknown>, said: () => void): Promise<void> {
  try {
    await work();
    said();
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "live" }));
  }
}
