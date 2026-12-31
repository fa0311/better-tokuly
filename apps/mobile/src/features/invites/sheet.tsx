import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { chat, common } from "@tokuly/api";
import { putConversation, storeCreated } from "@tokuly/core/chat";
import {
  INVITES_ANSWERS,
  type InviteLink,
  inviteQueries,
  linksChanged,
  type RoomLinks,
  SENT_AT_ONCE,
  USUAL_TERMS,
  workingLink,
} from "@tokuly/core/invites";
import { randomUUID } from "expo-crypto";
import { Link2, Plus, Send } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { NotRead, notRead, Row, Section } from "#/components/page";
import { PeoplePicker, PersonChip } from "#/components/people-picker";
import { FormScrollView } from "#/components/reveal";
import { BackMark } from "#/components/screen-header";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { useShareLink, useShareSheet } from "#/features/engagement/share-sheet";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { LinkCard, LinkDetail, LinkPlace, LinksPanel, useNewLink } from "./link";
import type { InviteRoom } from "./room";

/** Which part of the sheet is up: inviting, all the links, or one of them. */
export type InviteView = "invite" | "links" | InviteLink;

/**
 * Inviting to a room, the same for every kind of room and as on the web: its link with the QR code,
 * and friends to ask in. What a room cannot do, or not for this person, is left out; everything else
 * is in the same place. `at`: the part it opens at, `undefined` is closed; from there on the sheet
 * itself keeps which part is up, so every caller has all of them.
 */
export function InviteSheet({
  room,
  at,
  onClose,
}: {
  room: InviteRoom;
  at: InviteView | undefined;
  onClose(): void;
}) {
  // What it opened at is what its back button leads to at last.
  const [first, setFirst] = useState(at);
  const [view, setView] = useState(at);
  if (at !== first) {
    setFirst(at);
    setView(at);
  }
  const [picked, setPicked] = useState<common.UserSummary[]>([]);
  const [shared, setShared] = useState<{ url: string; link?: InviteLink }>();
  const subject = shared?.link && room.subjectOf?.(shared.link);
  const asThing = useShareSheet(subject ?? { type: common.SubjectType.UNSPECIFIED, id: "" }, {
    title: room.name,
  });
  const asAddress = useShareLink(shared ? new URL(shared.url).pathname : "/", room.name);
  const share = (url: string, link?: InviteLink) => {
    setShared({ url, link });
    (link && room.subjectOf ? asThing : asAddress).open();
  };
  const back =
    view === undefined || view === first
      ? undefined
      : () => setView(typeof view === "object" && first === "invite" ? "links" : first);
  const { links } = room;
  return (
    <>
      <Sheet
        // One sheet at a time: it is back, as it was, when the sharing is over.
        visible={view !== undefined && !asThing.isOpen && !asAddress.isOpen}
        onClose={() => {
          setPicked([]);
          onClose();
        }}
        testID="invite-sheet"
      >
        <FormScrollView nestedScrollEnabled contentContainerClassName="gap-5 px-3 pt-1 pb-4">
          <Head room={room} view={view} onBack={back} />
          {typeof view === "object" && links ? (
            <LinkDetail
              room={room}
              links={links}
              link={view}
              onShare={(link) => share(link.url, link)}
              onRenewed={setView}
              onEnded={() =>
                first === view ? onClose() : setView(first === "invite" ? "links" : first)
              }
            />
          ) : view === "links" && links ? (
            <LinksPanel room={room} links={links} onOpen={setView} />
          ) : (
            <>
              {room.fixedLink && (
                <LinkCard
                  room={room}
                  url={room.fixedLink}
                  onShare={() => room.fixedLink && share(room.fixedLink)}
                />
              )}
              {links && (
                <TheLink room={room} links={links} onShare={share} onAll={() => setView("links")} />
              )}
              {room.friends && <Friends room={room} picked={picked} onPicked={setPicked} />}
            </>
          )}
        </FormScrollView>
      </Sheet>
      {asThing.sheet}
      {asAddress.sheet}
    </>
  );
}

function Head({
  room,
  view,
  onBack,
}: {
  room: InviteRoom;
  view: InviteView | undefined;
  onBack?(): void;
}) {
  const { t } = useTranslation(["invites", "common"]);
  return (
    <View className="gap-1">
      <View className="min-h-11 flex-row items-center gap-1">
        {onBack && (
          <IconButton
            testID="invite-back"
            label={t("common:actions.back")}
            icon={<BackMark size={22} />}
            onPress={onBack}
          />
        )}
        <Heading level={1} inLine="fills">
          {view === "links" ? t("link.title") : t("title", { name: room.name })}
        </Heading>
      </View>
      {view === "invite" && room.lead && (
        <Text className="text-sm leading-5 text-ink-soft">{room.lead}</Text>
      )}
    </View>
  );
}

/** The newest link that works, or the button that makes one as most people want it. */
function TheLink({
  room,
  links,
  onShare,
  onAll,
}: {
  room: InviteRoom;
  links: RoomLinks;
  onShare(url: string, link: InviteLink): void;
  onAll(): void;
}) {
  const { t } = useTranslation("invites");
  const { colors } = useTheme();
  const list = useInfiniteQuery(inviteQueries.links(links));
  const make = useNewLink(links);
  const link = workingLink(list.data?.pages.flatMap((page) => page.items));
  return (
    <View className="gap-3">
      {link ? (
        <LinkCard room={room} url={link.url} link={link} onShare={() => onShare(link.url, link)} />
      ) : notRead(list) ? (
        <NotRead
          query={list}
          loading={<LinkPlace codes={links.codes} />}
          namespace={links.namespace}
          compact
        />
      ) : (
        <LinkPlace codes={links.codes}>
          <View className="flex-1 items-center justify-center gap-3 rounded-card bg-surface-2 px-4 py-6">
            <Text className="text-center text-sm font-bold text-ink">{t("link.emptyBody")}</Text>
            <Button
              testID="invite-make"
              center
              icon={<Plus size={16} color={colors["on-brand"]} />}
              loading={make.isPending}
              onPress={() => make.write(USUAL_TERMS)}
            >
              {t("link.create")}
            </Button>
          </View>
        </LinkPlace>
      )}
      <Section>
        <Row
          testID="invite-all"
          leading={<Link2 size={20} color={colors.ink} />}
          title={t("link.all")}
          onPress={onAll}
        />
      </Section>
    </View>
  );
}

/** Friends to ask in: by the room itself, or by sending them its link. */
function Friends({
  room,
  picked,
  onPicked,
}: {
  room: InviteRoom;
  picked: common.UserSummary[];
  onPicked(picked: common.UserSummary[]): void;
}) {
  const { t } = useTranslation("invites");
  const { colors } = useTheme();
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const friends = room.friends === "byLink" ? undefined : room.friends;
  const { invited } = room;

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
    return sendTo(userIds, link?.url ?? "");
  };
  /** As the account that picked: an answer after another one took over is not shown to that one. */
  const sendTo = async (userIds: string[], text: string) => {
    const answer = await asAccount(({ api }) =>
      Promise.allSettled(
        userIds.map(async (userId) => {
          const { conversation } = await api
            .service(chat.ConversationService)
            .openDirect({ userId });
          const conversationId = conversation?.id ?? "";
          const { message } = await api
            .service(chat.MessageService)
            .sendMessage({ conversationId, clientId: randomUUID(), text });
          return { conversation, message };
        }),
      ),
    );
    const sent = (answer ?? []).flatMap((each) =>
      each.status === "fulfilled" ? [each.value] : [],
    );
    for (const { conversation, message } of sent) {
      if (conversation) putConversation(queryClient, conversation);
      if (message) storeCreated(queryClient, message);
    }
    const refused = answer?.find((each) => each.status === "rejected");
    if (refused && sent.length === 0) throw refused.reason;
    if (refused) toast.error(errorMessage(refused.reason, { namespace: "chat" }));
    return answer && sent.length;
  };
  const invite = useMutation({
    mutationFn: (userIds: string[]) =>
      friends ? asAccount(() => friends.invite(userIds)) : sendLink(userIds),
    onSuccess: (count) => {
      if (count === undefined) return;
      onPicked([]);
      say(
        INVITES_ANSWERS,
        count === 0 ? "friends.sentNone" : friends?.adds ? "friends.added" : "friends.sent",
        { count },
      );
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: room.namespace })),
  });

  return (
    <View className="gap-2" testID="invite-friends">
      <Heading level={3}>{t("friends.title")}</Heading>
      {friends?.lead && <Text className="text-sm leading-5 text-ink-soft">{friends.lead}</Text>}
      {invited && invited.people.length > 0 && (
        <View className="gap-1.5" testID="invited-people">
          <Text className="text-sm font-bold text-ink-soft">{t("friends.invited")}</Text>
          <View className="flex-row flex-wrap gap-1.5">
            {invited.people.map((user) => (
              <PersonChip
                key={user.id}
                testID={`uninvite-${user.handle}`}
                user={user}
                label={t("friends.takeBack", { name: nameOf({ user }) })}
                onRemove={() => invited.takeBack(user.id)}
              />
            ))}
          </View>
          {invited.more}
        </View>
      )}
      <PeoplePicker
        testID="invite-friend"
        picked={picked}
        onChange={onPicked}
        taken={friends?.taken}
        limit={friends ? friends.limit : SENT_AT_ONCE}
        busy={invite.isPending}
        className="max-h-72"
      />
      <Button
        testID="invite-send"
        block
        icon={<Send size={16} color={colors["on-brand"]} />}
        disabled={picked.length === 0}
        loading={invite.isPending}
        onPress={() => invite.mutate(picked.map((user) => user.id))}
      >
        {picked.length === 0
          ? t("friends.pick")
          : t(friends?.adds ? "friends.add" : "friends.send", { count: picked.length })}
      </Button>
    </View>
  );
}
