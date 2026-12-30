import { useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { refusedBy } from "@tokuly/core/actions";
import { endsPoll, patchThread, pollOfThread, voteInThread } from "@tokuly/core/community";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { PollCard } from "#/features/polls";
import { currentAccount } from "#/features/session/account";
import { errorMessage } from "#/lib/errors";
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
  const store = (answer: { poll?: community.Poll; refused?: unknown } | undefined): boolean => {
    const next = answer?.poll;
    if (next) patchThread(queryClient, threadId, (each) => ({ ...each, poll: next }));
    if (answer?.refused) throw answer.refused;
    return answer !== undefined;
  };
  const close = async () => {
    // The question can outlive the account that was asked.
    const owner = currentAccount();
    await confirm({
      title: t("poll.closeTitle"),
      description: t("poll.closeBody"),
      confirmLabel: t("poll.close"),
      send: () =>
        asAccount(() => boardClient().closePoll({ threadId }), owner)
          .then(store)
          .catch(refusedBy((error) => toast.error(errorMessage(error, { namespace: NS })))),
    });
  };
  return (
    <PollCard
      poll={pollOfThread(poll)}
      namespace={NS}
      vote={
        canVote
          ? async (choices) =>
              store(await asAccount(() => voteInThread(boardClient(), threadId, poll, choices)))
          : undefined
      }
      end={endsPoll(c, thread) ? close : undefined}
    />
  );
}
