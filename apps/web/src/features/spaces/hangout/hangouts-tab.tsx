import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { chat, spaces } from "@tokuly/api";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { BellOff } from "lucide-react";
import { toast } from "sonner";
import { DecisionPlace, type Hold, useDecided } from "#/components/decided";
import { useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { groupPage } from "#/features/chat/opening";
import { Nothing } from "#/features/create/nothing";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { Faces } from "../parts";
import { useGroupCalls, useGroupRooms, useInvitations } from "./data";

/** The rooms of the person's groups, open ones first, and the invitations waiting for an answer. */
export function HangoutsTab() {
  const { t } = useTranslation("spaces");
  const rooms = useGroupRooms();
  const asked = useInvitations();
  const invitations = useDecided(asked.data ?? [], ({ conversationId }) => conversationId);

  if (notRead(rooms) || notRead(asked))
    return (
      <NotRead
        query={[rooms, asked]}
        loading={
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        }
      />
    );
  const hangouts = rooms.data?.pages.flatMap((page) => page.rooms) ?? [];
  return (
    <div className="flex flex-col gap-6">
      {invitations.rows.length > 0 && (
        <section className="flex flex-col gap-3" data-testid="hangout-invitations">
          <Heading>{t("hangouts.invitations")}</Heading>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {invitations.rows.map((invitation) => (
              <Invitation
                key={invitation.conversationId}
                invitation={invitation}
                said={invitations.saidOf(invitation)}
                hold={(answer) => invitations.hold(answer, invitation)}
                onAnswered={(accept) =>
                  invitations.decide(
                    invitation,
                    t(accept ? "hangouts.accepted" : "hangouts.declined"),
                  )
                }
              />
            ))}
          </div>
        </section>
      )}
      {hangouts.length === 0 ? (
        <Nothing of="hangouts" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
    <Row
      card
      link={groupPage(hangout.groupId)}
      className={cn(open && "bg-lime text-[#17122b]")}
      data-testid="hangout-card"
      leading={
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-surface text-3xl leading-none">
          {hangout.emoji || "🛋️"}
        </span>
      }
      title={<EmojiText text={hangout.name} />}
      badges={
        hangout.muted && (
          <BellOff className="size-4 shrink-0 opacity-60" aria-label={t("hangout.mutedLabel")} />
        )
      }
      below={
        open ? (
          <span className="mt-1 flex items-center gap-2 text-sm font-bold">
            <Faces users={inside.slice(0, 4)} size="xs" />
            {t("hangouts.inside", { count: inside.length })}
          </span>
        ) : (
          <span className="mt-1 text-sm font-bold text-ink-soft">
            {t("hangouts.nobody", { count: hangout.memberCount })}
          </span>
        )
      }
    />
  );
}

function Invitation({
  invitation,
  said,
  hold,
  onAnswered,
}: {
  invitation: chat.GroupInvitation;
  said: string | undefined;
  hold: Hold;
  onAnswered(accept: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const respond = useRespondToInvite(invitation.conversationId, hold, onAnswered);
  return (
    <div
      className="sticker flex flex-col gap-3 rounded-card bg-brand-soft p-4"
      data-testid="hangout-invitation"
    >
      <Link
        {...groupPage(invitation.conversationId)}
        // One declined is nobody's to open; one accepted is among the groups below.
        disabled={said !== undefined}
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
      <DecisionPlace said={said}>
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
      </DecisionPlace>
    </div>
  );
}

/** Accepts or declines an invitation to a group. */
export function useRespondToInvite(
  groupId: string,
  hold: Hold = (answer) => answer,
  onAnswered?: (accept: boolean) => void,
) {
  const calls = useGroupCalls();
  return useMutation({
    mutationFn: (accept: boolean) => hold(calls.answer(groupId, accept)),
    onSuccess: (_response, accept) => {
      onAnswered?.(accept);
      if (accept) say(SPACES_ANSWERS, "toast.hangoutJoined");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "spaces" })),
  });
}
