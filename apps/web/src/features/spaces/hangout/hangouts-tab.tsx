import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { chat, spaces } from "@tokuly/api";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { BellOff } from "lucide-react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { Faces } from "../parts";
import { useGroupRooms, useHangoutCalls, useInvitations } from "./data";

/** The rooms of the person's groups, open ones first, and the invitations waiting for an answer. */
export function HangoutsTab() {
  const { t } = useTranslation("spaces");
  const rooms = useGroupRooms();
  const asked = useInvitations();

  if (notRead(rooms) || notRead(asked))
    return (
      <NotRead
        query={[rooms, asked]}
        loading={
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        }
      />
    );
  const hangouts = rooms.data?.pages.flatMap((page) => page.rooms) ?? [];
  const invitations = asked.data ?? [];
  return (
    <div className="flex flex-col gap-6">
      {invitations.length > 0 && (
        <section className="flex flex-col gap-3" data-testid="hangout-invitations">
          <h2 className="text-lg font-black">{t("hangouts.invitations")}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {invitations.map((invitation) => (
              <Invitation key={invitation.conversationId} invitation={invitation} />
            ))}
          </div>
        </section>
      )}
      {hangouts.length === 0 ? (
        <Nothing of="hangouts" />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {hangouts.map((room) => (
              <HangoutCard key={room.groupId} hangout={room} />
            ))}
          </div>
          <LoadMore query={rooms} />
        </>
      )}
    </div>
  );
}

function HangoutCard({ hangout }: { hangout: spaces.GroupRoom }) {
  const { t } = useTranslation("spaces");
  const inside = hangout.inside.flatMap(({ user }) => user ?? []);
  const open = inside.length > 0;
  return (
    <Link
      to="/spaces/hangouts/$hangoutId"
      params={{ hangoutId: hangout.groupId }}
      className={cn(
        "pressable sticker flex items-center gap-3 rounded-card p-4",
        open ? "bg-lime text-[#17122b]" : "bg-surface",
      )}
      data-testid="hangout-card"
      data-open={open || undefined}
    >
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-surface text-3xl leading-none">
        {hangout.emoji || "🛋️"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-lg font-black">
            <EmojiText text={hangout.name} />
          </span>
          {hangout.muted && (
            <BellOff className="size-4 shrink-0 opacity-60" aria-label={t("hangout.mutedLabel")} />
          )}
        </span>
        {open ? (
          <span className="mt-1 flex items-center gap-2 text-sm font-bold">
            <Faces users={inside.slice(0, 4)} size="xs" />
            {t("hangouts.inside", { count: inside.length })}
          </span>
        ) : (
          <span className={cn("mt-1 block text-sm font-bold", !open && "text-ink-soft")}>
            {t("hangouts.nobody", { count: hangout.memberCount })}
          </span>
        )}
      </span>
    </Link>
  );
}

function Invitation({ invitation }: { invitation: chat.GroupInvitation }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const respond = useRespondToInvite(invitation.conversationId);
  return (
    <div className="sticker flex flex-col gap-3 rounded-card bg-brand-soft p-4">
      <Link
        to="/spaces/hangouts/$hangoutId"
        params={{ hangoutId: invitation.conversationId }}
        className="flex items-center gap-3"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-2xl leading-none">
          {invitation.emoji || "🛋️"}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-black">
            <EmojiText text={invitation.name} />
          </span>
          <span className="block truncate text-sm font-bold text-ink-soft">
            {t("hangouts.invitedBy", {
              name: nameOf({ user: invitation.owner }),
              count: invitation.memberCount,
            })}
          </span>
        </span>
      </Link>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="lime"
          loading={respond.isPending && respond.variables === true}
          disabled={respond.isPending}
          onClick={() => respond.mutate(true)}
        >
          {t("hangouts.accept")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={respond.isPending}
          onClick={() => respond.mutate(false)}
        >
          {t("hangouts.decline")}
        </Button>
      </div>
    </div>
  );
}

/** Accepts or declines an invitation to a hangout. */
export function useRespondToInvite(hangoutId: string) {
  const calls = useHangoutCalls();
  return useMutation({
    mutationFn: (accept: boolean) => calls.answer(hangoutId, accept),
    onSuccess: (_response, accept) => {
      if (accept) say(SPACES_ANSWERS, "toast.hangoutJoined");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "spaces" })),
  });
}
