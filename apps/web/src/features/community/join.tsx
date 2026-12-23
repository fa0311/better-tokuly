import { useMutation, useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import { inviteCodeOf, refreshMembership, storeCommunity } from "@tokuly/core/community";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import type { RelationState } from "#/components/relation-button";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { TextArea, TextField } from "#/components/ui/field";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { communityClient, NS } from "./api";

const S = community.MembershipStatus;
const V = community.CommunityVisibility;

/**
 * Joining a community, wherever it is offered (its page, an event of it): one press joins an open
 * one, asks to join the others, and takes a request back. Render `dialogs` once.
 */
export function useJoin(c: community.Community): {
  state: RelationState;
  press(): void;
  loading: boolean;
  dialogs: ReactNode;
} {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const status = c.viewer?.status ?? S.NONE;
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

  const done = (joined: community.JoinCommunityResponse) => {
    if (joined.community) storeCommunity(queryClient, joined.community);
    refreshMembership(queryClient, c.id);
    toast.success(joined.status === S.MEMBER ? t("join.welcome") : t("join.requested"));
  };
  const join = useMutation({
    mutationFn: () => communityClient().joinCommunity({ communityId: c.id }),
    onSuccess: done,
    onError,
  });
  const cancel = useMutation({
    mutationFn: () => communityClient().cancelJoinRequest({ communityId: c.id }),
    onSuccess: () => {
      setWithdrawing(false);
      refreshMembership(queryClient, c.id);
      toast(t("join.cancelled"));
    },
    onError,
  });

  return {
    state: status === S.MEMBER ? "active" : status === S.REQUESTED ? "requested" : "none",
    press:
      status === S.REQUESTED
        ? () => setWithdrawing(true)
        : c.visibility === V.PUBLIC
          ? () => join.mutate()
          : () => setAsking(true),
    loading: join.isPending,
    dialogs: (
      <>
        <ConfirmDialog
          open={withdrawing}
          onOpenChange={setWithdrawing}
          title={t("join.cancelTitle")}
          description={t("join.cancelBody", { name: c.name })}
          confirmLabel={t("join.cancelConfirm")}
          loading={cancel.isPending}
          onConfirm={() => cancel.mutate()}
        />
        {status !== S.MEMBER && status !== S.BANNED && (
          <JoinRequestDialog community={c} open={asking} onOpenChange={setAsking} onJoined={done} />
        )}
      </>
    ),
  };
}

/** Asking to join a community that is not open: its questions, or an invite code that lets one straight in. */
function JoinRequestDialog({
  community: c,
  open,
  onOpenChange,
  onJoined,
}: {
  community: community.Community;
  open: boolean;
  onOpenChange(open: boolean): void;
  onJoined(response: community.JoinCommunityResponse): void;
}) {
  const { t } = useTranslation(NS);
  const [answers, setAnswers] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const inviteCode = inviteCodeOf(code);
  const join = useMutation({
    mutationFn: () =>
      communityClient().joinCommunity({
        communityId: c.id,
        inviteCode,
        answers: inviteCode ? [] : c.joinQuestions.map((_, index) => answers[index]?.trim() ?? ""),
      }),
    onSuccess: (response) => {
      onOpenChange(false);
      onJoined(response);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const complete =
    Boolean(inviteCode) || c.joinQuestions.every((_, index) => answers[index]?.trim());
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("join.requestTitle", { name: c.name })}
      description={t("join.requestBody")}
      footer={
        <Button loading={join.isPending} disabled={!complete} onClick={() => join.mutate()}>
          {inviteCode ? t("join.withCode") : t("join.send")}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        {c.joinQuestions.map((question, index) => (
          <TextArea
            key={question}
            label={question}
            maxLength={500}
            value={answers[index] ?? ""}
            disabled={Boolean(inviteCode)}
            onChange={(event) =>
              setAnswers((current) => {
                const next = [...current];
                next[index] = event.target.value;
                return next;
              })
            }
          />
        ))}
        <TextField
          label={t("join.codeLabel")}
          hint={t("join.codeHint")}
          value={code}
          autoCapitalize="off"
          autoComplete="off"
          onChange={(event) => setCode(event.target.value)}
        />
      </div>
    </Dialog>
  );
}
