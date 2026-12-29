import { useNavigate } from "@tanstack/react-router";
import { type chat, common } from "@tokuly/api";
import { UserRow, useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { Menu } from "#/components/ui/menu";
import { MoreButton } from "#/components/ui/more-button";
import { useSubjectMenu } from "#/features/engagement";
import { useVoiceRoom } from "#/features/spaces/hangout/data";
import { useRespondToInvite } from "#/features/spaces/hangout/hangouts-tab";
import { useTranslation } from "#/lib/use-translation";
import { groupPage } from "./opening";

/** A group the person was asked into: who by, who is in it, who is in its room now, and the answer. */
export function GroupInvitation({ invitation }: { invitation: chat.GroupInvitation }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["spaces", "chat"]);
  const navigate = useNavigate();
  const { conversationId, name, emoji, icon, owner, members, memberCount } = invitation;
  const respond = useRespondToInvite(conversationId);
  // Unread is quiet: who is inside is said beside the names.
  const room = useVoiceRoom(conversationId).data;
  const inside = new Set(room?.inside.map(({ user }) => user?.id));
  const more = useSubjectMenu(
    { type: common.SubjectType.SPACE, id: conversationId },
    { label: name, share: false, report: true },
  );
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 overflow-y-auto px-4 py-5">
      <Card
        className="relative flex flex-col items-center gap-3 text-center"
        data-testid="group-invitation"
      >
        <div className="absolute top-2 right-2">
          <Menu
            title={name}
            trigger={<MoreButton aria-label={t("room.more")} />}
            actions={more.actions}
          />
        </div>
        {icon?.url ? (
          <img
            src={icon.url}
            alt=""
            className="sticker-sm size-16 rounded-[1.15rem] object-cover"
          />
        ) : (
          <div className="text-5xl">{emoji || "👥"}</div>
        )}
        <p className="max-w-full text-xl font-black break-words">{name}</p>
        <p className="font-bold">
          {t("hangout.invitedTitle", { name: nameOf({ user: invitation.invitedBy ?? owner }) })}
        </p>
        <p className="text-sm text-ink-soft">{t("hangout.invitedBody")}</p>
        <div className="flex gap-2">
          <Button
            variant="lime"
            loading={respond.isPending && respond.variables === true}
            disabled={respond.isPending}
            onClick={() =>
              respond.mutate(true, { onSuccess: () => void navigate(groupPage(conversationId)) })
            }
          >
            {t("hangouts.accept")}
          </Button>
          <Button
            variant="ghost"
            disabled={respond.isPending}
            onClick={() =>
              respond.mutate(false, { onSuccess: () => void navigate({ to: "/chat", search: {} }) })
            }
          >
            {t("hangouts.decline")}
          </Button>
        </div>
      </Card>
      <section>
        <Heading level={4} className="px-3 pt-3 pb-1">
          {t("chat:members.title", { count: memberCount })}
        </Heading>
        <ul className="flex flex-col" data-testid="invited-members">
          {members.map((user) => (
            <li key={user.id}>
              <UserRow
                user={user}
                personRole={user.id === owner?.id ? "owner" : undefined}
                detail={inside.has(user.id) ? t("hangout.insideNow") : undefined}
                className="rounded-2xl px-2 py-2"
              />
            </li>
          ))}
        </ul>
      </section>
      {more.dialogs}
    </div>
  );
}
