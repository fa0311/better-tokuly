import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { errorReason, groupInvites } from "@tokuly/api";
import { GROUP_INVITE_REFUSALS, groupInviteHref, groupInviteQueries } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { JOIN_MESSAGE_MAX } from "@tokuly/core/chat/rules";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { TextArea } from "#/components/ui/field";
import { Logo } from "#/components/ui/logo";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { EmojiText } from "#/features/emoji";
import { OpenInApp } from "#/features/pwa";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useSessionStatus } from "#/stores/session";
import { AnonymousNotice } from "./anonymous";
import { chatKeys } from "./api";
import { errorMessage } from "./errors";
import { inviteClient } from "./invite-client";

const Standing = groupInvites.GroupInviteStanding;

/**
 * What an invite to a group opens: the group's name, picture and size, and
 * one button. Someone without an account is sent through sign-up (or
 * sign-in) and comes back here; someone signed in joins at once, or asks the
 * managers where the group approves who joins.
 */
export function GroupInviteScreen({ code }: { code: string }) {
  const { t } = useTranslation("chat");
  const status = useSessionStatus();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const here = groupInviteHref(code);
  const preview = useQuery({
    ...groupInviteQueries.preview(inviteClient, code),
    // What it answers a visitor is not what it answers the account they come back with.
    queryKey: [...chatKeys.invitePreview(code), status],
    enabled: status !== "unknown",
    retry: false,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: chatKeys.invitePreview(code) });
  const open = (conversationId: string) =>
    void navigate({ to: "/chat/$conversationId", params: { conversationId } });
  const [message, setMessage] = useState("");
  const join = useMutation({
    mutationFn: () => inviteClient().joinGroupByInvite({ code, message: message.trim() }),
    onSuccess: ({ standing, conversation }) => {
      if (standing === Standing.MEMBER && conversation) {
        void queryClient.invalidateQueries({ queryKey: chatKeys.lists });
        say(CHAT_ANSWERS, "invite.welcome");
        open(conversation.id);
      } else {
        say(CHAT_ANSWERS, "invite.requested");
        void refresh();
      }
    },
    onError: (error) => {
      toast.error(errorMessage(error));
      void refresh();
    },
  });
  const cancel = useMutation({
    mutationFn: () => inviteClient().cancelGroupJoinRequest({ code }),
    onSuccess: () => {
      say(CHAT_ANSWERS, "invite.cancelled");
      void refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const group = preview.data;
  const refusal = errorReason(preview.error);
  return (
    <main className="min-h-dvh bg-bg">
      <header className="mx-auto flex h-16 max-w-md items-center px-4">
        <Link to="/" aria-label="Tokuly">
          <Logo />
        </Link>
      </header>
      <div className="mx-auto max-w-md px-4 pb-16">
        {refusal && GROUP_INVITE_REFUSALS.includes(refusal) ? (
          <EmptyState
            emoji="💔"
            title={refusal === "INVITE_INVALID" ? t("invite.invalid") : errorMessage(preview.error)}
            body={t("invite.invalidBody")}
            action={
              <Link to="/">
                <Button variant="secondary">{t("invite.home")}</Button>
              </Link>
            }
          />
        ) : notRead(preview) || !group ? (
          <NotRead
            query={preview}
            namespace="chat"
            loading={<PaneSpinner />}
            gone={
              <Link to="/">
                <Button variant="secondary">{t("invite.home")}</Button>
              </Link>
            }
          />
        ) : (
          <article
            className="sticker animate-pop-in flex flex-col items-center gap-3 rounded-card bg-surface px-5 py-8 text-center"
            data-testid="group-invite"
          >
            {group.icon?.url ? (
              <img
                src={group.icon.url}
                alt=""
                className="size-24 rounded-full border-2 border-ink object-cover"
              />
            ) : (
              <div
                aria-hidden
                className="grid size-24 place-items-center rounded-full border-2 border-ink bg-brand-soft text-4xl"
              >
                👥
              </div>
            )}
            <h1 className="max-w-full break-words text-2xl font-black leading-tight">
              <EmojiText text={group.name} />
            </h1>
            <p className="-mt-1 text-sm font-bold text-ink-soft">
              {t("invite.members", { count: group.memberCount })}
            </p>
            {group.anonymous && group.standing !== Standing.MEMBER && <AnonymousNotice />}
            <div className="mt-3 flex w-full flex-col gap-2">
              {status !== "signedIn" ? (
                <>
                  <Link to="/signup" search={{ redirect: here }}>
                    <Button block size="lg">
                      {t("invite.signUp")}
                    </Button>
                  </Link>
                  <Link to="/login" search={{ redirect: here }}>
                    <Button block variant="secondary">
                      {t("invite.signIn")}
                    </Button>
                  </Link>
                </>
              ) : group.standing === Standing.MEMBER ? (
                <Button block size="lg" variant="lime" onClick={() => open(group.conversationId)}>
                  {t("invite.open")}
                </Button>
              ) : group.standing === Standing.REQUESTED ? (
                <>
                  <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold">
                    {t("invite.requested")}
                  </p>
                  <Button
                    block
                    variant="ghost"
                    loading={cancel.isPending}
                    onClick={() => cancel.mutate()}
                  >
                    {t("invite.cancel")}
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-ink-soft">
                    {group.joinApproval ? t("invite.needsApproval") : t("invite.history")}
                  </p>
                  {group.anonymous && group.joinApproval && (
                    <TextArea
                      className="text-start"
                      label={t("anonymous.message")}
                      hint={t("anonymous.messageHint")}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      maxLength={JOIN_MESSAGE_MAX}
                      rows={3}
                    />
                  )}
                  <Button block size="lg" loading={join.isPending} onClick={() => join.mutate()}>
                    {group.joinApproval ? t("invite.request") : t("invite.join")}
                  </Button>
                </>
              )}
              {/* A phone with the app opens the same invite there. */}
              <OpenInApp className="mt-2 text-center" />
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
