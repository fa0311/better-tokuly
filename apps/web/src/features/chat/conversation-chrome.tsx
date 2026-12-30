import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { type chat, type common, identity, toMillis } from "@tokuly/api";
import type { Told } from "@tokuly/core/actions";
import {
  isAnonymous,
  isGroup,
  isSecret,
  joinedParticipants,
  peerOf,
  pinnedQuery,
  shownSender,
  type Who,
  whoById,
} from "@tokuly/core/chat";
import { listed } from "@tokuly/core/format";
import {
  Camera,
  ChevronDown,
  Eye,
  Images,
  Info,
  MoreVertical,
  Phone,
  Pin,
  Search,
  Video,
} from "lucide-react";
import { type NameOf, UserName, useHandleOf, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { CountBadge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { OfflineInstead } from "#/components/ui/offline-line";
import { HeaderActions, HeaderButton, PageHeader } from "#/components/ui/page";
import { useReason, useSlotMenu } from "#/features/engagement";
import { ActionButtons } from "#/features/engagement/action-buttons";
import { useFriendActions } from "#/features/friends/actions/use-friend-actions";
import { useFriendsById, useFriendsKnown } from "#/features/map/data";
import { cn } from "#/lib/cn";
import { useJoinAsked } from "#/lib/join-asked";
import { explain } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useConversationActions } from "./actions";
import { AnonymousMark } from "./anonymous";
import { messageClient, useFeature } from "./api";
import { joinCall, startCall, useActiveCallId } from "./calls/session";
import { ConversationAvatar } from "./conversation-avatar";
import { useConversationContext } from "./conversation-context";
import type { ConversationDialog } from "./conversation-dialogs";
import { useConversationMenu } from "./conversation-menu";
import { DisappearingMark } from "./disappearing";
import { useGroupActions } from "./group-actions";
import type { PanelKind } from "./info-panel";
import { useLive, useLiveCall, usePresent, useTyping } from "./live";
import { useNamedLink } from "./named-link";
import { useOnline, useTitleOf } from "./people";
import { useCountdown } from "./pov";
import { useChatSentences } from "./preview";
import { SecretBanner } from "./secret/banner";
import { playTime } from "./text";

/** The parts of an open conversation around its messages: the header, the notices under it, and the small overlays. */

function namesOf(
  language: string,
  conversation: chat.Conversation,
  userIds: string[],
  who: Who,
  nameOf: NameOf,
): string {
  const names = userIds.map((userId) => {
    const user = whoById(conversation, userId, who);
    return user ? nameOf({ user }) : "";
  });
  return listed(language, names.filter(Boolean));
}

export function ConversationHeader({
  onPanel,
  onDialog,
  onRequestPov,
}: {
  onPanel(panel: PanelKind): void;
  onDialog(dialog: ConversationDialog): void;
  onRequestPov?(): void;
}) {
  const nameOf = useNameOf();
  const titleOf = useTitleOf();
  const handleOf = useHandleOf();
  const { t, i18n } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, me, who, writable, accepted } = useConversationContext();
  const group = isGroup(conversation);
  const peer = peerOf(conversation, me.id);
  const online = useOnline(peer?.id);
  const typing = useTyping(conversation.id, me.id);
  const present = usePresent(conversation.id, me.id);
  const conversationMenu = useConversationMenu(conversation, onDialog);
  const groupActions = useGroupActions();
  const groupMenu = useSlotMenu(groupActions.menu, groupActions.runs);
  const title = titleOf(conversation, me.id);
  const secret = isSecret(conversation);
  const person = !group && !secret && !conversation.readOnly && !peer?.deleted ? peer : undefined;
  // A conversation with calls keeps their room, also while one is running.
  const read = useFeature("callsEnabled");
  const calls = writable && accepted && !secret && !isAnonymous(conversation) && read.has;
  const callsShown = !read.reading && !conversation.activeCallId;
  const videoCall = useVideoCall();
  const notYet = calls === "unknown" ? t("call.toast.unknown") : undefined;

  const subtitle =
    typing.length > 0
      ? {
          text: group
            ? t("typing.named", {
                names:
                  namesOf(i18n.language, conversation, typing, who, nameOf) || t("people.someone"),
              })
            : t("typing.short"),
          className: "text-brand",
        }
      : present.length > 0
        ? {
            text: group
              ? t("presence.group", {
                  names:
                    namesOf(i18n.language, conversation, present, who, nameOf) ||
                    t("people.someone"),
                })
              : t("presence.direct"),
            className: "text-success",
          }
        : group
          ? {
              text: t("group.memberCount", { count: conversation.memberCount }),
              className: "text-ink-soft",
            }
          : online && !conversation.readOnly
            ? { text: t("presence.online"), className: "text-success" }
            : { text: handleOf({ user: peer }), className: "text-ink-soft" };

  // The server cannot search, pin or list what a secret talk says.
  const menu: MenuAction[] = [
    ...(group && calls ? [videoCall(notYet)] : []),
    ...groupMenu,
    { label: t("panel.info"), icon: <Info />, onSelect: () => onPanel("info") },
    ...(secret
      ? []
      : [
          { label: t("info.search"), icon: <Search />, onSelect: () => onPanel("search") },
          { label: t("info.pins"), icon: <Pin />, onSelect: () => onPanel("pinned") },
          { label: t("info.media"), icon: <Images />, onSelect: () => onPanel("media") },
        ]),
    ...(onRequestPov
      ? [{ label: t("composer.pov"), icon: <Camera />, onSelect: onRequestPov }]
      : []),
    ...conversationMenu,
  ];

  return (
    <PageHeader
      sticky={false}
      width="full"
      back="/chat"
      beside
      heading={
        // Drawn by hand: the name in a conversation's bar.
        <button
          type="button"
          onClick={() => onPanel("info")}
          aria-label={t("info.open", { name: title })}
          // On a phone the name has all the room between the buttons, whose discs keep their own distance.
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-1.5 py-1 text-left hover:bg-surface-2 max-sm:-mx-3 max-sm:gap-2 max-sm:px-1"
        >
          <ConversationAvatar conversation={conversation} myId={me.id} size="bar" />
          <span className="min-w-0 flex-1">
            <span className="flex min-w-0 items-center gap-1.5">
              {group ? (
                <span className="truncate font-black" data-testid="conversation-title">
                  {title}
                </span>
              ) : (
                <span className="flex min-w-0 font-black" data-testid="conversation-title">
                  <UserName user={peer} link={false} />
                </span>
              )}
              <AnonymousMark conversation={conversation} />
              <DisappearingMark conversation={conversation} />
            </span>
            <OfflineInstead>
              <span
                className={cn(
                  "flex items-center gap-1 truncate text-xs font-bold",
                  subtitle.className,
                )}
                data-testid="conversation-subtitle"
              >
                {present.length > 0 && typing.length === 0 && <Eye className="size-3.5 shrink-0" />}
                <span className="truncate">{subtitle.text}</span>
              </span>
            </OfflineInstead>
          </span>
        </button>
      }
      actions={
        <HeaderActions>
          {person ? (
            <PersonActions
              calls={calls}
              reading={read.reading}
              user={person}
              entries={menu}
              title={title}
            />
          ) : (
            <>
              {calls && (
                <HeaderButton
                  label={t("call.startVoice")}
                  tone="soft"
                  aria-disabled={notYet ? true : undefined}
                  aria-description={notYet}
                  className={cn(!callsShown && "invisible", notYet && "opacity-55")}
                  onClick={() =>
                    notYet
                      ? void explain(notYet)
                      : void startCall(queryClient, conversation.id, false)
                  }
                >
                  <Phone className="size-5" />
                </HeaderButton>
              )}
              <Menu
                title={title}
                actions={menu}
                trigger={
                  <HeaderButton label={t("menu.conversation")} tone="soft">
                    <MoreVertical className="size-5" />
                  </HeaderButton>
                }
              />
            </>
          )}
          {groupActions.dialogs}
        </HeaderActions>
      }
    />
  );
}

/**
 * The first entry of a conversation's menu, as the bar beside it starts a voice call. It is there from
 * the start wherever there may be calls: `refused` says why not yet, and in a call that runs it joins
 * with the camera on.
 */
function useVideoCall(): (refused: string | undefined) => MenuAction {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation } = useConversationContext();
  const running = useLiveCall(conversation.activeCallId);
  return (refused) => ({
    id: "call-video",
    label: t("call.startVideo"),
    icon: <Video />,
    refused,
    onSelect: () => {
      if (refused) explain(refused);
      else if (running) void joinCall(queryClient, { ...running, video: true });
      else void startCall(queryClient, conversation.id, true);
    },
  });
}

/**
 * The other person of a direct conversation, as everywhere else they are met: what can be done with
 * them in front, the rest in the menu before what is done with the conversation.
 */
function PersonActions({
  calls,
  reading,
  user,
  entries,
  title,
}: {
  /** Whether calls run on this server, for a viewer who takes part in those of the conversation. */
  calls: Told;
  /** That is being asked for the first time: the buttons keep their room, unseen. */
  reading: boolean;
  user: common.UserSummary;
  entries: MenuAction[];
  title: string;
}) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation } = useConversationContext();
  const call = useLiveCall(conversation.activeCallId);
  const friend = useFriendsById()[user.id];
  const known = useFriendsKnown();
  const { offers, runs, dialogs } = useFriendActions(
    {
      user,
      name: friend?.nickname || undefined,
      // Until the friends are read, what only one has keeps its place: unseen in the bar, dimmed in the menu.
      relationship: friend
        ? identity.Relationship.FRIENDS
        : known
          ? identity.Relationship.NONE
          : "unknown",
      // Who takes no calls from the viewer still has theirs joined.
      reach: {
        messages: Boolean(conversation.viewer?.reach?.messages),
        // One that runs says by itself that there are calls here.
        calls: conversation.activeCallId
          ? Boolean(calls)
          : Boolean(conversation.viewer?.reach?.calls) && calls,
      },
    },
    "chatHeader",
    {
      runs: {
        call: () =>
          void (call
            ? joinCall(queryClient, call)
            : startCall(queryClient, conversation.id, false)),
      },
    },
  );
  const more = useSlotMenu(offers.more, runs);
  const videoCall = useVideoCall();
  const reasonOf = useReason(offers.front);
  const calling = offers.front.find((slot) => slot.id === "call");
  return (
    <>
      <ActionButtons slots={offers.front} runs={runs} hidden={!known || reading} />
      <Menu
        title={title}
        actions={[...(calling ? [videoCall(reasonOf(calling))] : []), ...more, ...entries]}
        trigger={
          <HeaderButton label={t("menu.conversation")} tone="soft">
            <MoreVertical className="size-5" />
          </HeaderButton>
        }
      />
      {dialogs}
    </>
  );
}

/** A call is running here and the viewer is not in it: who is, and the way in. */
function CallBanner() {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, accepted } = useConversationContext();
  const call = useLiveCall(conversation.activeCallId);
  const mine = useActiveCallId();
  useJoinAsked(call?.id ?? "", accepted && mine !== call?.id, () => {
    if (call) void joinCall(queryClient, call);
  });
  // One that runs says by itself that there are calls here.
  if (!call || !accepted || mine === call.id) return null;
  const joined = joinedParticipants(call);
  return (
    <div
      className="flex items-center gap-3 border-b-2 border-line bg-success/15 px-4 py-2"
      data-testid="call-banner"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-success text-white">
        {call.video ? <Video className="size-4" /> : <Phone className="size-4" />}
      </span>
      <p className="min-w-0 flex-1 truncate text-sm font-black">
        {joined.length > 0
          ? t("call.banner.running", { count: joined.length })
          : t("call.banner.ringing")}
      </p>
      <span className="flex -space-x-2">
        {joined.slice(0, 3).map((user) => (
          <Avatar key={user.id} user={user} size="xs" />
        ))}
      </span>
      <Button size="sm" variant="lime" onClick={() => void joinCall(queryClient, call)}>
        {t("call.join")}
      </Button>
    </div>
  );
}

/** A POV request is waiting: how long is left, and the way to it. */
function PovBanner({ onOpen }: { onOpen(messageId: string): void }) {
  const { t } = useTranslation("chat");
  const { conversation, me } = useConversationContext();
  const request = useLive((state) => state.openPov[conversation.id]);
  const left = useCountdown(request ? toMillis(request.expiresAt) : 0);
  if (!request || left <= 0 || request.answeredBy.includes(me.id)) return null;
  const mine = request.requesterId === me.id;
  return (
    <button
      type="button"
      onClick={() => onOpen(request.requestMessageId)}
      className="flex w-full items-center gap-3 border-b-2 border-line bg-sun/25 px-4 py-2 text-left"
      data-testid="pov-banner"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sun text-[#17122b]">
        <Camera className="size-4" />
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-black">
        {mine
          ? t(request.targetId ? "pov.banner.waiting" : "pov.banner.waitingGroup")
          : t("pov.banner.asked")}
      </span>
      <span className="shrink-0 text-xs font-bold text-ink-soft tabular-nums">
        {t("pov.timeLeft", { time: playTime(left / 1000) })}
      </span>
    </button>
  );
}

/** The most recently pinned message; opens the list of pins. */
function PinnedBar({ onOpen }: { onOpen(): void }) {
  const { contentText } = useChatSentences();
  const { conversation, who, reader } = useConversationContext();
  // Unread is quiet: the bar is a shortcut to the list of pins, which says it.
  const pinned = useInfiniteQuery(pinnedQuery(messageClient, conversation.id));
  const messages = pinned.data?.pages.flatMap((page) => page.messages) ?? [];
  const latest = messages[0];
  const link = useNamedLink(latest?.text, conversation);
  if (!latest) return null;
  return (
    // Drawn by hand: the bar of the pinned message.
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-2 border-b-2 border-line bg-surface px-4 py-2 text-left"
      data-testid="pinned-bar"
    >
      <Pin className="size-4 shrink-0 text-brand" />
      <span className="min-w-0 flex-1 truncate text-sm">
        <span className="font-black">
          <UserName user={who(shownSender(latest, conversation))} link={false} />
        </span>{" "}
        <span className="text-ink-soft">{contentText(latest, reader, link)}</span>
      </span>
      {messages.length > 1 && (
        <span className="shrink-0 rounded-full bg-surface-2 px-2 text-xs font-bold text-ink-soft">
          {messages.length}
        </span>
      )}
    </button>
  );
}

/** The notices between the header and the messages. */
export function ConversationBanners({
  onPanel,
  onJump,
}: {
  onPanel(panel: PanelKind): void;
  onJump(messageId: string): void;
}) {
  return (
    <>
      <SecretBanner />
      <CallBanner />
      <PovBanner onOpen={onJump} />
      <PinnedBar onOpen={() => onPanel("pinned")} />
    </>
  );
}

/** In place of the composer while a message request waits for the viewer's answer. */
export function RequestBar({ onDeclined }: { onDeclined(): void }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { conversation, me } = useConversationContext();
  const actions = useConversationActions();
  const peer = peerOf(conversation, me.id);
  const secret = isSecret(conversation);
  return (
    <div
      className="shrink-0 border-t-2 border-line bg-surface px-4 pt-3 pb-safe text-center"
      data-testid="request-bar"
    >
      <p className="font-black">
        {t(secret ? "secret.requestTitle" : "request.title", { name: nameOf({ user: peer }) })}
      </p>
      <p className="mt-0.5 text-sm text-ink-soft">
        {t(secret ? "secret.requestLead" : "request.lead")}
      </p>
      <div className="mt-3 flex justify-center gap-2">
        <Button
          variant="ghost"
          onClick={() =>
            void actions.respond(conversation, false).then((done) => done && onDeclined())
          }
        >
          {t("request.decline")}
        </Button>
        <Button variant="lime" onClick={() => void actions.respond(conversation, true)}>
          {t("request.accept")}
        </Button>
      </div>
    </div>
  );
}

/** "Aoi is typing…" over the bottom of the list (it takes no room, so nothing jumps). */
export function TypingPill() {
  const { t } = useTranslation("chat");
  const { conversation, me, who } = useConversationContext();
  const typing = useTyping(conversation.id, me.id);
  if (typing.length === 0) return null;
  const first = whoById(conversation, typing[0]!, who);
  return (
    <div
      className="pointer-events-none absolute bottom-2 left-3 z-10 flex animate-pop-in items-center gap-2 rounded-full border-2 border-line bg-surface py-1 pr-3 pl-1.5"
      role="status"
      data-testid="typing-indicator"
    >
      {first && <Avatar user={first} size="xs" />}
      <span className="flex items-center gap-1" aria-hidden>
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-1.5 animate-bounce rounded-full bg-ink-faint"
            style={{ animationDelay: `${dot * 140}ms` }}
          />
        ))}
      </span>
      <span className="sr-only">{t("typing.short")}</span>
    </div>
  );
}

/** Appears while the reader is away from the newest messages; counts what arrived meanwhile. */
export function JumpToLatest({ count, onClick }: { count: number; onClick(): void }) {
  const { t } = useTranslation("chat");
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("message.jumpToLatest")}
      className="pressable sticker-sm absolute right-3 bottom-3 z-10 grid size-11 animate-pop-in place-items-center rounded-full bg-surface"
      data-testid="jump-to-latest"
    >
      <ChevronDown className="size-6" />
      <CountBadge count={count} className="absolute -top-2 -right-1" />
    </button>
  );
}
