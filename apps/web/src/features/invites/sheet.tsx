import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import {
  INVITES_ANSWERS,
  inviteQueries,
  linksChanged,
  type RoomLinks,
  SENT_AT_ONCE,
  USUAL_TERMS,
  workingLink,
} from "@tokuly/core/invites";
import { ChevronRight, Link2, Plus, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { PeoplePicker, PersonChip } from "#/components/people-picker";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { sendDirect } from "#/features/chat/open-direct";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { LinkCard, LinkPlace, LinksPanel, TALL, useLinkChange } from "./link";
import type { InviteRoom } from "./room";

export interface InviteSheetProps {
  room: InviteRoom;
  open: boolean;
  onOpenChange(open: boolean): void;
}

/**
 * Inviting to a room, the same for every kind of room: its link with the QR code, and friends to
 * ask in. What a room cannot do, or not for this person, is left out; everything else is in the
 * same place.
 */
export function InviteSheet({ room, open, onOpenChange }: InviteSheetProps) {
  const { t } = useTranslation("invites");
  const [all, setAll] = useState(false);
  const { links } = room;
  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("title", { name: room.name })}
        description={room.lead}
        className={TALL}
      >
        {open && (
          <div className="flex flex-col gap-6" data-testid="invite-sheet">
            {room.fixedLink && <LinkCard room={room} url={room.fixedLink} />}
            {links && (
              <div className="flex flex-col gap-2">
                <TheLink room={room} links={links} />
                <button
                  type="button"
                  onClick={() => setAll(true)}
                  className="-mx-3 flex min-h-12 items-center gap-3 rounded-2xl px-3 py-2 text-start hover:bg-surface-2"
                >
                  <Link2 className="size-5 shrink-0" />
                  <span className="min-w-0 flex-1 font-bold">{t("link.all")}</span>
                  <ChevronRight className="size-5 shrink-0 text-ink-faint rtl:-scale-x-100" />
                </button>
              </div>
            )}
            {room.friends && <Friends room={room} />}
          </div>
        )}
      </Dialog>
      {links && <LinksDialog room={room} open={open && all} onOpenChange={setAll} />}
    </>
  );
}

/** All the links of a room, by themselves. */
export function LinksDialog({ room, open, onOpenChange }: InviteSheetProps) {
  const { t } = useTranslation("invites");
  if (!room.links) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t("link.title")} className={TALL}>
      {open && <LinksPanel room={room} links={room.links} />}
    </Dialog>
  );
}

/** The newest link that works, or the button that makes one as most people want it. */
function TheLink({ room, links }: { room: InviteRoom; links: RoomLinks }) {
  const { t } = useTranslation("invites");
  const list = useInfiniteQuery(inviteQueries.links(links));
  const { make } = useLinkChange(links);
  const link = workingLink(list.data?.pages.flatMap((page) => page.items));
  if (link) return <LinkCard room={room} url={link.url} link={link} />;
  if (notRead(list))
    return (
      <NotRead
        query={list}
        loading={<LinkPlace codes={links.codes} />}
        namespace={links.namespace}
        compact
      />
    );
  return (
    <LinkPlace codes={links.codes}>
      <div className="flex flex-col items-center justify-center gap-3 rounded-card bg-surface-2 px-4 py-6 text-center">
        <p className="text-sm font-bold">{t("link.emptyBody")}</p>
        <Button
          icon={<Plus className="size-4" />}
          loading={make.isPending}
          onClick={() => make.mutate()}
        >
          {t("link.create")}
        </Button>
      </div>
    </LinkPlace>
  );
}

/** Friends to ask in: by the room itself, or by sending them its link. */
function Friends({ room }: { room: InviteRoom }) {
  const { t } = useTranslation("invites");
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState<common.UserSummary[]>([]);
  const friends = room.friends === "byLink" ? undefined : room.friends;
  const invited = room.invited;

  const sendLink = async (userIds: string[]) => {
    const { links } = room;
    if (!links) return 0;
    const held = await queryClient.fetchInfiniteQuery({
      ...inviteQueries.links(links),
      staleTime: 30_000,
    });
    let link = workingLink(held.pages.flatMap((page) => page.items));
    if (!link) {
      link = await links.make(USUAL_TERMS);
      linksChanged(queryClient, links, { made: link });
    }
    const url = link?.url ?? "";
    const sent = await Promise.allSettled(
      userIds.map((userId) => sendDirect(queryClient, userId, url)),
    );
    const arrived = sent.filter((result) => result.status === "fulfilled").length;
    const refused = sent.find((result) => result.status === "rejected");
    if (refused && arrived === 0) throw refused.reason;
    if (refused) toast.error(errorMessage(refused.reason, { namespace: "chat" }));
    return arrived;
  };
  const invite = useMutation({
    mutationFn: (userIds: string[]) => (friends ? friends.invite(userIds) : sendLink(userIds)),
    onSuccess: (count) => {
      setPicked([]);
      say(
        INVITES_ANSWERS,
        count === 0 ? "friends.sentNone" : friends?.adds ? "friends.added" : "friends.sent",
        { count },
      );
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: room.namespace })),
  });

  return (
    <section className="flex flex-col gap-3" data-testid="invite-friends">
      <div>
        <Heading level={3}>{t("friends.title")}</Heading>
        {friends?.lead && <p className="text-sm text-ink-soft">{friends.lead}</p>}
      </div>
      {invited && invited.people.length > 0 && (
        <div data-testid="invited-people">
          <p className="pb-1.5 text-sm font-bold text-ink-soft">{t("friends.invited")}</p>
          <ul className="flex flex-wrap gap-1.5">
            {invited.people.map((user) => (
              <li key={user.id}>
                <PersonChip
                  user={user}
                  label={t("friends.takeBack", { name: nameOf({ user }) })}
                  onRemove={() => invited.takeBack(user.id)}
                />
              </li>
            ))}
          </ul>
          {invited.more}
        </div>
      )}
      <PeoplePicker
        picked={picked}
        onChange={setPicked}
        taken={friends?.taken}
        limit={friends ? friends.limit : SENT_AT_ONCE}
        busy={invite.isPending}
        className="max-h-72 overflow-y-auto"
      />
      <Button
        block
        icon={<Send className="size-4" />}
        // Off without losing the focus: once they are invited nobody is picked, and one goes on from here.
        loading={invite.isPending || picked.length === 0}
        busy={invite.isPending}
        onClick={() => invite.mutate(picked.map((user) => user.id))}
      >
        {picked.length === 0
          ? t("friends.pick")
          : t(friends?.adds ? "friends.add" : "friends.send", { count: picked.length })}
      </Button>
    </section>
  );
}
