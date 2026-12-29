import { useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { endsPoll, patchThread, pollOfThread } from "@tokuly/core/community";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { PollCard } from "#/features/polls";
import { currentAccount } from "#/features/session/account";
import { asAccount, boardClient, NS } from "./data";

/** The poll of a thread. */
export function ThreadPoll({
  community: c,
  thread,
  poll,
  canVote,
}: {
  community: community.Community;
  thread: community.Thread;
  poll: community.Poll;
  canVote: boolean;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const threadId = thread.id;
  const store = (answer: { poll?: community.Poll } | undefined): boolean => {
    const next = answer?.poll;
    if (next) patchThread(queryClient, threadId, (each) => ({ ...each, poll: next }));
    return answer !== undefined;
  };
  const close = async () => {
    // The question can outlive the account that was asked.
    const owner = currentAccount();
    const yes = await confirm({
      title: t("poll.closeTitle"),
      description: t("poll.closeBody"),
      confirmLabel: t("poll.close"),
    });
    if (yes) store(await asAccount(() => boardClient().closePoll({ threadId }), owner));
  };
  return (
    <PollCard
      poll={pollOfThread(poll)}
      namespace={NS}
      vote={
        canVote
          ? async (choices) => {
              const optionIds = choices.flatMap((index) => poll.options[index]?.id ?? []);
              return store(await asAccount(() => boardClient().votePoll({ threadId, optionIds })));
            }
          : undefined
      }
      end={endsPoll(c, thread) ? close : undefined}
    />
  );
}
