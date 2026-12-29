import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { endsPoll, patchThread, pollOfThread, voteInThread } from "@tokuly/core/community";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "#/components/ui/confirm";
import { PollCard } from "#/features/polls";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { boardClient, NS } from "./api";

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
  /** The viewer may vote (a member who is not timed out). */
  canVote: boolean;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [closing, setClosing] = useState(false);
  const store = (next: community.Poll | undefined) => {
    if (next) patchThread(queryClient, thread.id, (each) => ({ ...each, poll: next }));
  };
  const close = useMutation({
    mutationFn: () => boardClient().closePoll({ threadId: thread.id }),
    onSuccess: ({ poll: next }) => {
      setClosing(false);
      store(next);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  return (
    <>
      <PollCard
        poll={pollOfThread(poll)}
        namespace={NS}
        vote={
          canVote
            ? async (choices) => {
                const answer = await voteInThread(boardClient(), thread.id, poll, choices);
                store(answer.poll);
                if (answer.refused) throw answer.refused;
              }
            : undefined
        }
        end={endsPoll(c, thread) ? () => setClosing(true) : undefined}
      />
      <ConfirmDialog
        open={closing}
        onOpenChange={setClosing}
        title={t("poll.closeTitle")}
        description={t("poll.closeBody")}
        confirmLabel={t("poll.close")}
        loading={close.isPending}
        onConfirm={() => close.mutate()}
      />
    </>
  );
}
