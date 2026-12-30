import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import { inviteCodeOf, refreshMembership, storeCommunity } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { JOIN_ANSWER_MAX, joinAnswerRule } from "@tokuly/core/community/rules";
import { draftKey } from "@tokuly/core/drafts";
import { type ReactNode, useMemo, useState } from "react";
import { toast } from "sonner";
import * as v from "valibot";
import type { RelationState } from "#/components/relation-button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { reasonOf, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { draftOf } from "#/lib/use-draft";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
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
    say(COMMUNITY_ANSWERS, joined.status === S.MEMBER ? "join.welcome" : "join.requested");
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
      say(COMMUNITY_ANSWERS, "join.cancelled");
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
  const userId = useMe()?.user?.id;
  const { id, joinQuestions } = c;
  // An answer is kept until it is sent, each under its question.
  const drafts = useMemo(
    () => joinQuestions.map((question) => draftOf(userId, draftKey.joining(id, question))),
    [userId, id, joinQuestions],
  );
  const form = useAppForm({
    defaultValues: { answers: joinQuestions.map(() => ""), code: "" },
    onSubmit: async ({ value, formApi }) => {
      const inviteCode = inviteCodeOf(value.code);
      try {
        const response = await communityClient().joinCommunity({
          communityId: c.id,
          inviteCode,
          answers: inviteCode ? [] : value.answers.map((answer) => answer.trim()),
        });
        onOpenChange(false);
        onJoined(response);
        for (const draft of drafts) draft.save("");
      } catch (error) {
        showRefusal(formApi, error, inviteCode ? { INVITE_INVALID: "code" } : {}, NS);
      }
    },
  });
  const withCode = useStore(form.store, (state) => inviteCodeOf(state.values.code) !== "");
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        startsFrom={() => ({ answers: drafts.map((draft) => draft.load()), code: "" })}
        title={t("join.requestTitle", { name: c.name })}
        description={t("join.requestBody")}
        submitLabel={withCode ? t("join.withCode") : t("join.send")}
        cancelLabel={false}
      >
        {c.joinQuestions.map((question, index) => (
          <form.AppField
            key={question}
            name={`answers[${index}]`}
            validators={{
              onChangeListenTo: ["code"],
              // A code lets one in without the answers.
              onChange: ({ value, fieldApi }) =>
                inviteCodeOf(fieldApi.form.state.values.code)
                  ? undefined
                  : reasonOf(joinAnswerRule, value),
            }}
            listeners={{ onChange: ({ value }) => drafts[index]?.save(value) }}
          >
            {(field) => (
              <field.TextArea
                namespace={NS}
                label={question}
                maxLength={JOIN_ANSWER_MAX}
                disabled={withCode}
                data-kept={drafts[index]?.kept ? "" : undefined}
              />
            )}
          </form.AppField>
        ))}
        <form.AppField name="code" validators={{ onChange: v.string() }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              label={t("join.codeLabel")}
              hint={t("join.codeHint")}
              autoCapitalize="off"
              autoComplete="off"
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
