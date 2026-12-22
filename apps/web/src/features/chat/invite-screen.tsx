import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { chat, errorReason } from "@tokuly/api";
import { groupInviteHref } from "@tokuly/core/chat";
import { toast } from "sonner";
import { nameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Logo } from "#/components/ui/logo";
import { EmptyState } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { EmojiText } from "#/features/emoji";
import { OpenInApp } from "#/features/pwa";
import { useTranslation } from "#/lib/use-translation";
import { useSessionStatus } from "#/stores/session";
import { chatKeys, conversationClient } from "./api";
import { errorMessage } from "./errors";

const Standing = chat.GroupInviteStanding;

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
    queryKey: chatKeys.invitePreview(code),
    queryFn: () => conversationClient().previewGroupInvite({ code }),
    // The preview names the viewer's own standing once they are signed in.
    enabled: status !== "unknown",
    retry: false,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: chatKeys.invitePreview(code) });
  const open = (conversationId: string) =>
    void navigate({ to: "/chat/$conversationId", params: { conversationId } });
  const join = useMutation({
    mutationFn: () => conversationClient().joinGroupByInvite({ code }),
    onSuccess: ({ standing, conversation }) => {
      if (standing === Standing.MEMBER && conversation) {
        void queryClient.invalidateQueries({ queryKey: chatKeys.lists });
        toast.success(t("invite.welcome"), { icon: "🎉" });
        open(conversation.id);
      } else {
        toast.success(t("invite.requested"));
        void refresh();
      }
    },
    onError: (error) => {
      toast.error(errorMessage(error));
      void refresh();
    },
  });
  const cancel = useMutation({
    mutationFn: () => conversationClient().cancelGroupJoinRequest({ code }),
    onSuccess: () => {
      toast(t("invite.cancelled"));
      void refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const group = preview.data;
  return (
    <main className="min-h-dvh bg-bg">
      <header className="mx-auto flex h-16 max-w-md items-center px-4">
        <Link to="/" aria-label="Tokuly">
          <Logo />
        </Link>
      </header>
      <div className="mx-auto max-w-md px-4 pb-16">
        {status === "unknown" || preview.isPending ? (
          <PaneSpinner />
        ) : !group ? (
          <EmptyState
            emoji="💔"
            title={
              errorReason(preview.error) === "INVITE_INVALID"
                ? t("invite.invalid")
                : errorMessage(preview.error)
            }
            body={t("invite.invalidBody")}
            action={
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
            {group.inviter && !group.inviter.deleted && (
              <p className="flex max-w-full items-center gap-2 text-sm text-ink-soft">
                <Avatar user={group.inviter} size="xs" />
                <span className="min-w-0 truncate">
                  {t("invite.from", { name: nameOf({ user: group.inviter }) })}
                </span>
              </p>
            )}
            <h1 className="max-w-full break-words text-2xl font-black leading-tight">
              <EmojiText text={group.name} />
            </h1>
            <p className="-mt-1 text-sm font-bold text-ink-soft">
              {t("invite.members", { count: group.memberCount })}
            </p>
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
                  {group.joinApproval && (
                    <p className="text-sm text-ink-soft">{t("invite.needsApproval")}</p>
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
