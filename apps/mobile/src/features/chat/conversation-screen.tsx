import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { chat, common, errorReason, identity, toMillis } from "@tokuly/api";
import {
  abilitiesOf,
  canWrite,
  isAnonymous,
  isGone,
  isGroup,
  isOpen,
  isSecret,
  mayShowOnce,
  peerOf,
  personId,
  type Row,
  storeCreated,
  viewerShown,
  whoById,
  whyNotWrite,
} from "@tokuly/core/chat";
import { router } from "expo-router";
import {
  Camera,
  Copy,
  Eye,
  Flag,
  Forward,
  Images,
  Info,
  Languages,
  MoreVertical,
  Pencil,
  Phone,
  Pin,
  PinOff,
  Reply,
  RotateCw,
  Search,
  SmilePlus,
  Timer,
  Trash2,
  Video,
} from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { UserName, useHandleOf, useNameOf } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { ListRow } from "#/components/list-row";
import { OfflineLine, useOnline } from "#/components/offline-note";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { goBack, ScreenHeader } from "#/components/screen-header";
import { toast } from "#/components/toast";
import { recordEmojiUse } from "#/features/emoji/data";
import { EmojiPicker } from "#/features/emoji/picker";
import { QuickReactions } from "#/features/emoji/quick-reactions";
import { ActionButtons, useSlotActions } from "#/features/engagement/action-tiles";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useFriendActions } from "#/features/friends/actions";
import { useFriendsById, useFriendsKnown } from "#/features/map/data";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { useAppActive } from "#/lib/app-state";
import { canCopy, copyText } from "#/lib/clipboard";
import { useNowUntil } from "#/lib/clock";
import { errorMessage, notThere } from "#/lib/errors";
import { realtime } from "#/lib/realtime";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import { AiLeftOutBanner } from "./ai-consent-switch";
import { AnonymousMark } from "./anonymous";
import { TranslationBlock, useTranslate } from "./assist";
import { BotOffBanner } from "./bot";
import { joinCall, startCall, useCallSession } from "./calls/session";
import { useChatAdds } from "./chat-adds";
import { Composer } from "./composer";
import { type ConversationDialog, ConversationDialogs } from "./conversation-dialogs";
import { useConversationMenu } from "./conversation-menu";
import { ConversationAvatar } from "./conversation-row";
import {
  deleteMessage,
  fetchConversation,
  markRead,
  messageClient,
  pinMessage,
  showMessage,
  toggleReaction,
  useCapabilities,
  useConversation,
  useFeature,
  useOpened,
  useUnreadOf,
  useWho,
} from "./data";
import { DisappearingMark } from "./disappearing";
import { useGroupActions } from "./group-actions";
import { useJump } from "./jump";
import { useLive, usePersonOnline, usePresent, useTyping } from "./live";
import { MessageBubble } from "./message-bubble";
import { ForwardSheet, ReactionsSheet, ReceiptsSheet } from "./message-sheets";
import { useMessageWindow } from "./message-window";
import { discard, type Outgoing, retry, send, useOutgoing } from "./outbox";
import { PovAnswerSheet, PovBanner, PovProvider, PovRequestSheet } from "./pov";
import { SecretBanner } from "./secret/banner";
import { useShown } from "./secret/shown";
import { SummaryButton, useSummary } from "./summary";
import { closedText, dayLabel, useTitleOf } from "./text";
import { useOnceViewer } from "./view-once";

/** "Has the conversation open" is repeated this often while it is on screen. */
const PRESENCE_EVERY_MS = 30_000;
/** Reactions one tap away; the web's picker has the rest. */
/** Messages take one Unicode emoji per reaction (`EMOJI_INVALID` for a `:shortcode:`). */
const MESSAGE_EMOJI = { custom: false } as const;

/** The emoji the viewer reacted to a message with. */
const ownReactions = (message: chat.Message) =>
  message.reactions.filter((reaction) => reaction.reactedByMe).map((reaction) => reaction.emoji);
/** How close to the newest message still counts as "at the bottom". */
const AT_END_PX = 80;
/** Opened at a message, the list shows what was said just before it too. */
const OPENS_IN_VIEW = 160;
/** So many rows past the view count as next to it: closing a room there changes nothing in view. */
const ROWS_NEAR = 3;

/** One conversation: its messages, paged both ways, live, and the composer. */
export function ConversationScreen({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation("chat");
  const me = useMe()?.user;
  const conversation = useConversation(conversationId);
  if (!me) return null;
  // The header keeps its place, with the way back, while the conversation is read and when it is gone.
  // The list may still hold a row of a conversation the server says is not there.
  if ((notThere(conversation.error) || !conversation.data) && !notRead(conversation))
    return (
      <Screen>
        <ScreenHeader fallback="/chats">{null}</ScreenHeader>
        <EmptyState emoji="🚪" title={t("gone.title")} body={t("gone.body")} />
        <View className="items-center">
          <Button center variant="secondary" onPress={() => goBack("/chats")}>
            {t("gone.back")}
          </Button>
        </View>
      </Screen>
    );
  if (!conversation.data)
    return (
      <Screen>
        <ScreenHeader fallback="/chats">{null}</ScreenHeader>
        <NotRead query={conversation} namespace="chat" />
      </Screen>
    );
  return <Open conversation={conversation.data} account={me} />;
}

function Header({
  conversation,
  myId,
  onRequestPov,
}: {
  conversation: chat.Conversation;
  myId: string;
  /** Opens "ask for a POV": the menu offers it where the composer does. */
  onRequestPov?(): void;
}) {
  const handleOf = useHandleOf();
  const titleOf = useTitleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const online = useOnline();
  const who = useWho(conversation.id);
  const typing = useTyping(conversation.id, myId);
  const present = usePresent(conversation.id, myId);
  const namesOf = (ids: string[]) =>
    ids
      .flatMap((id) => whoById(conversation, id, who) ?? [])
      .map((user) => nameOf({ user }))
      .join(t("people.separator")) || t("people.someone");
  const peer = peerOf(conversation, myId);
  const peerOnline = usePersonOnline(peer?.id);
  const [dialog, setDialog] = useState<ConversationDialog>(null);
  const menu = useConversationMenu(conversation, setDialog);
  const secret = isSecret(conversation);
  const person =
    !isGroup(conversation) && !secret && !conversation.readOnly && !peer?.deleted
      ? peer
      : undefined;
  const groupActions = useGroupActions(conversation);
  const entries: SheetAction[] = [
    ...useSlotActions(groupActions.menu, groupActions.runs),
    {
      key: "info",
      label: t("panel.info"),
      icon: <Info size={20} color={colors.ink} />,
      onPress: () => router.push({ pathname: "/chat/[id]/info", params: { id: conversation.id } }),
    },
    // The server cannot search, pin or list what a secret talk says.
    ...(secret
      ? []
      : [
          {
            key: "search",
            label: t("info.search"),
            icon: <Search size={20} color={colors.ink} />,
            onPress: () =>
              router.push({ pathname: "/chat/[id]/search", params: { id: conversation.id } }),
          },
          {
            key: "pins",
            label: t("info.pins"),
            icon: <Pin size={20} color={colors.ink} />,
            onPress: () =>
              router.push({ pathname: "/chat/[id]/pins", params: { id: conversation.id } }),
          },
          {
            key: "media",
            label: t("info.media"),
            icon: <Images size={20} color={colors.ink} />,
            onPress: () =>
              router.push({ pathname: "/chat/[id]/media", params: { id: conversation.id } }),
          },
        ]),
    ...(onRequestPov
      ? [
          {
            key: "pov",
            label: t("composer.pov"),
            icon: <Camera size={20} color={colors.ink} />,
            onPress: onRequestPov,
          },
        ]
      : []),
    ...menu,
  ];
  return (
    <ScreenHeader
      fallback="/chats"
      actions={
        person ? (
          <PersonActions
            key={person.id}
            user={person}
            conversation={conversation}
            title={titleOf(conversation, myId)}
            entries={entries}
          />
        ) : (
          <>
            <CallButton conversation={conversation} />
            <ConversationMenu title={titleOf(conversation, myId)} entries={entries} />
          </>
        )
      }
    >
      <Pressable
        testID="conversation-info-open"
        accessibilityRole="button"
        accessibilityLabel={t("info.open", { name: titleOf(conversation, myId) })}
        onPress={() =>
          router.push({ pathname: "/chat/[id]/info", params: { id: conversation.id } })
        }
        className="min-w-0 flex-1 flex-row items-center gap-2 rounded-2xl py-1 active:bg-surface-2"
      >
        <ConversationAvatar conversation={conversation} myId={myId} size="sm" />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-1.5">
            {isGroup(conversation) ? (
              <Text
                testID="conversation-title"
                numberOfLines={1}
                className="shrink font-black text-ink"
              >
                {titleOf(conversation, myId)}
              </Text>
            ) : (
              <UserName testID="conversation-title" user={peer} link={false} />
            )}
            <AnonymousMark conversation={conversation} />
            <DisappearingMark conversation={conversation} />
          </View>
          {!online ? (
            <OfflineLine className="h-4" />
          ) : typing.length > 0 ? (
            <Text
              testID="conversation-typing"
              numberOfLines={1}
              className="text-xs font-bold text-brand"
            >
              {isGroup(conversation)
                ? t("typing.named", { names: namesOf(typing) })
                : t("typing.short")}
            </Text>
          ) : present.length > 0 ? (
            <View testID="conversation-present" className="flex-row items-center gap-1">
              <Eye size={12} color={colors.success} />
              <Text numberOfLines={1} className="shrink text-xs font-bold text-success">
                {isGroup(conversation)
                  ? t("presence.group", { names: namesOf(present) })
                  : t("presence.direct")}
              </Text>
            </View>
          ) : isGroup(conversation) ? (
            <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
              {t("group.memberCount", { count: conversation.memberCount })}
            </Text>
          ) : peerOnline && !conversation.readOnly ? (
            <Text
              testID="conversation-online"
              numberOfLines={1}
              className="text-xs font-bold text-success"
            >
              {t("presence.online")}
            </Text>
          ) : peer && !peer.deleted ? (
            <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
              {handleOf({ user: peer })}
            </Text>
          ) : null}
        </View>
      </Pressable>
      {groupActions.sheet}
      <ConversationDialogs
        dialog={dialog}
        myId={myId}
        onClose={() => setDialog(null)}
        onGone={() => goBack("/chats")}
      />
    </ScreenHeader>
  );
}

function ConversationMenu({ title, entries }: { title: string; entries: SheetAction[] }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton
        look="bar"
        testID="conversation-menu"
        label={t("menu.conversation")}
        onPress={() => setOpen(true)}
        icon={<MoreVertical size={22} color={colors.ink} />}
      />
      <ActionSheet visible={open} title={title} actions={entries} onClose={() => setOpen(false)} />
    </>
  );
}

/**
 * The other person of a direct conversation, as everywhere else they are met: what can be done with
 * them in front, the rest in the menu before what is done with the conversation.
 */
function PersonActions({
  user,
  conversation,
  title,
  entries,
}: {
  user: common.UserSummary;
  conversation: chat.Conversation;
  title: string;
  entries: SheetAction[];
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const running = useLive((state) =>
    conversation.activeCallId ? state.calls[conversation.activeCallId] : undefined,
  );
  const friend = useFriendsById()[user.id];
  const known = useFriendsKnown();
  const { has: calls, reading } = useFeature("callsEnabled");
  const { offers, runs, sheets } = useFriendActions(
    {
      user,
      name: friend?.nickname || undefined,
      // Until the friends are read the buttons of one keep their room, unseen.
      relationship: friend || !known ? identity.Relationship.FRIENDS : identity.Relationship.NONE,
      // Who takes no calls from the viewer still has theirs joined.
      reach: {
        messages: Boolean(conversation.viewer?.reach?.messages),
        calls:
          canWrite(conversation) &&
          conversation.viewer?.requestState === chat.RequestState.ACCEPTED &&
          // One that runs says by itself that there are calls here.
          (conversation.activeCallId
            ? Boolean(calls)
            : Boolean(conversation.viewer.reach?.calls) && calls),
      },
    },
    "chatHeader",
    {
      call: () =>
        void (running
          ? joinCall(queryClient, running)
          : startCall(queryClient, conversation.id, false)),
    },
  );
  const more = useSlotActions(offers.more, runs);
  const canCall = offers.front.some(({ id, dimmed }) => id === "call" && !dimmed) && !running;
  return (
    <>
      <ActionButtons
        slots={offers.front}
        runs={runs}
        hidden={!known || reading}
        joins={{ call: running && t("call.join") }}
      />
      <ConversationMenu
        title={title}
        entries={[
          ...(canCall
            ? [
                {
                  key: "call-video",
                  label: t("call.startVideo"),
                  icon: <Video size={20} color={colors.ink} />,
                  onPress: () => void startCall(queryClient, conversation.id, true),
                },
              ]
            : []),
          ...(known ? more : []),
          ...entries,
        ]}
      />
      {sheets}
    </>
  );
}

/**
 * Starts a voice or video call, or joins the one running in the
 * conversation. Not there where calls are off, or before a request is
 * accepted, or among personas; idle while the person is in a call already. It keeps its room while
 * the server is asked whether it has calls, and says so when it could not be asked.
 */
function CallButton({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { has: calls, reading } = useFeature("callsEnabled");
  const inCall = useCallSession((state) => state.active !== null);
  const running = useLive((state) =>
    conversation.activeCallId ? state.calls[conversation.activeCallId] : undefined,
  );
  const [choosing, setChoosing] = useState(false);
  const accepted = conversation.viewer?.requestState === chat.RequestState.ACCEPTED;
  const uncallable = isSecret(conversation) || isAnonymous(conversation);
  if (!calls || !canWrite(conversation) || !accepted || uncallable) return null;
  return (
    <>
      <IconButton
        look="bar"
        testID="conversation-call"
        label={running ? t("call.join") : t("call.startVoice")}
        disabled={inCall}
        hidden={reading}
        refused={calls === "unknown" && !running ? t("call.toast.unknown") : undefined}
        onPress={() => (running ? void joinCall(queryClient, running) : setChoosing(true))}
        icon={<Phone size={22} color={running ? colors.success : colors.ink} />}
      />
      <ActionSheet
        visible={choosing}
        title={tm("chat.call.choose")}
        onClose={() => setChoosing(false)}
        actions={[
          {
            key: "call-voice",
            label: t("call.startVoice"),
            icon: <Phone size={20} color={colors.ink} />,
            onPress: () => void startCall(queryClient, conversation.id, false),
          },
          {
            key: "call-video",
            label: t("call.startVideo"),
            icon: <Video size={20} color={colors.ink} />,
            onPress: () => void startCall(queryClient, conversation.id, true),
          },
        ]}
      />
    </>
  );
}

/**
 * The whole screen inside the bars of the phone. It pads by the insets React knows before the first frame: a
 * `SafeAreaView` pads a moment after it, and the list, which has its place by then, would move.
 */
function Screen({ testID, children }: { testID?: string; children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View
      testID={testID}
      className="flex-1 bg-bg"
      style={{ paddingTop: top, paddingBottom: bottom }}
    >
      {children}
    </View>
  );
}

/** The empty room of a message that disappeared, as tall as the message was. */
function GoneRoom({ height }: { height: number }) {
  const { colors } = useTheme();
  // Kept from the first time it is drawn: nothing measures this row anew.
  const [kept] = useState(height);
  return (
    <View
      testID="gone-message"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="items-center justify-center opacity-50"
      style={{ height: kept }}
    >
      <Timer size={16} color={colors["ink-faint"]} />
    </View>
  );
}

function Open({
  conversation,
  account,
}: {
  conversation: chat.Conversation;
  /** The viewer's account; the others here may see a persona. */
  account: common.UserSummary;
}) {
  const titleOf = useTitleOf();
  const nameOf = useNameOf();
  const who = useWho(conversation.id);
  const me = viewerShown(conversation, account, who);
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const active = useAppActive();
  const { editWindowSeconds } = useCapabilities();
  const { has: assists } = useFeature("assistEnabled");
  const secret = isSecret(conversation);
  const window = useMessageWindow(
    conversation.id,
    conversation,
    account,
    useShown(conversation, me),
  );
  const summary = useSummary(conversation, window.missed);
  const outgoing = useOutgoing(conversation.id);
  const cursors = useLive((state) => state.cursors[conversation.id]);
  const list = useRef<FlashListRef<Row>>(null);
  const [atEnd, setAtEnd] = useState(true);
  // A message asked for from search, pins or media: the timeline holds it by now.
  const id = conversation.id;
  const once = useOnceViewer();
  const jump = useJump((state) => (state.target?.conversationId === id ? state.target : null));
  // The list is upside down, the newest message first: that end is where it starts, so it opens
  // there without a scroll, whatever the heights of the rows above turn out to be.
  const rows = [...window.rows].reverse();
  // How tall each row is: the room of a message that disappeared stays as tall as the message was.
  const [heights] = useState(() => new Map<string, number>());
  /** The list stands still: rooms out of view, and not next to it, close. */
  const closeRooms = () => {
    const visible = list.current?.computeVisibleIndices();
    if (!visible || !rows.some((row) => row.type === "gone")) return;
    const near = rows.slice(
      Math.max(visible.startIndex - ROWS_NEAR, 0),
      visible.endIndex + 1 + ROWS_NEAR,
    );
    window.keepNear(new Set(near.map((row) => row.key)));
  };
  const rooms = rows.filter((row) => row.type === "gone").length;
  useEffect(() => {
    if (rooms === 0) return;
    const frame = requestAnimationFrame(closeRooms);
    return () => cancelAnimationFrame(frame);
    // Only when one more is there: a scroll closes them as it ends.
  }, [rooms]);
  const rowOf = (messageId: string | undefined) =>
    rows.findIndex((row) => row.type === "message" && row.message.id === messageId);
  // Where the list opens, decided once its first messages are there: the message asked for, else
  // the row of "unread from here" (`null`: nothing was unread, it opens at the newest message).
  const [opensAt, setOpensAt] = useState<{ row: string; messageId?: string } | null>();
  if (opensAt === undefined && !window.unread && !window.settling) {
    const asked = rows[rowOf(jump?.messageId)];
    const unread = rows.find((row) => row.type === "unread");
    const at =
      jump && asked
        ? { row: asked.key, messageId: jump.messageId }
        : unread
          ? { row: unread.key }
          : null;
    setOpensAt(at);
    // Opened further up, it is not at the end, and what arrives does not take it there.
    setAtEnd(at === null);
  }
  // A row further up is scrolled to; the list is covered until it stands there.
  const [placed, setPlaced] = useState(false);
  const place = async () => {
    const index = opensAt ? rows.findIndex((row) => row.key === opensAt.row) : 0;
    if (index > 0)
      await list.current?.scrollToIndex({
        index,
        animated: false,
        viewPosition: 1,
        viewOffset: opensAt?.messageId ? OPENS_IN_VIEW : 0,
      });
    setPlaced(true);
  };
  const [replyTo, setReplyTo] = useState<chat.Message | null>(null);
  const [editing, setEditing] = useState<chat.Message | null>(null);
  const [menuFor, setMenuFor] = useState<chat.Message | null>(null);
  const [unsent, setUnsent] = useState<Outgoing | null>(null);
  // What the message sheet opens: each is a sheet of its own, about one message.
  const [forwarding, setForwarding] = useState<chat.Message | null>(null);
  const [reporting, setReporting] = useState<chat.Message | null>(null);
  const [receiptsOf, setReceiptsOf] = useState<chat.Message | null>(null);
  const [reactionsOf, setReactionsOf] = useState<chat.Message | null>(null);
  /** The message an emoji is being chosen for, past the quick ones. */
  const [reactingTo, setReactingTo] = useState<chat.Message | null>(null);
  /** Messages whose translation is shown, while the conversation is open. */
  const [translated, setTranslated] = useState<ReadonlySet<string>>(new Set());
  const [askingPov, setAskingPov] = useState(false);
  const [answeringPov, setAnsweringPov] = useState<string | null>(null);
  const conversationActions = useConversationActions();

  const viewer = conversation.viewer;
  const group = isGroup(conversation);
  const accepted = viewer?.requestState === chat.RequestState.ACCEPTED;
  const pendingRequest = viewer?.requestState === chat.RequestState.PENDING;
  // A silence that ends by itself opens the box again.
  const silencedUntil = viewer?.silencedUntil && toMillis(viewer.silencedUntil);
  const closed = whyNotWrite(conversation, useNowUntil(silencedUntil));
  const writable = closed === undefined;
  // A POV is asked of the one other person, or of everyone in a group, by someone who may write there;
  // a secret talk and an anonymous group have neither calls nor POVs.
  const anonymous = isAnonymous(conversation);
  const canAskPov = writable && accepted && !secret && !anonymous;
  const canCall = canAskPov;
  const requestPov = canAskPov ? () => setAskingPov(true) : undefined;
  const adds = useChatAdds(conversation, me?.id ?? "", canAskPov);

  // Co-presence: "has the conversation open", repeated while it is on screen.
  useEffect(() => {
    if (!active) return;
    const client = realtime();
    const announce = () => client.sendConversationPresence(id, true);
    announce();
    const timer = setInterval(announce, PRESENCE_EVERY_MS);
    const off = client.onFrame((frame) => frame.body.case === "welcome" && announce());
    return () => {
      clearInterval(timer);
      off();
      client.sendConversationPresence(id, false);
    };
  }, [id, active]);

  // The message asked for is marked for a moment; the list scrolls to it, unless it opened there.
  const [marked, setMarked] = useState<string | null>(null);
  const openedThere = useRef(false);
  const jumpIndex = jump ? rowOf(jump.messageId) : -1;
  useEffect(() => {
    if (!jump || jumpIndex < 0 || !placed) return;
    useJump.getState().done();
    setMarked(jump.messageId);
    if (opensAt?.messageId === jump.messageId && !openedThere.current) {
      openedThere.current = true;
      return;
    }
    requestAnimationFrame(() =>
      list.current?.scrollToIndex({ index: jumpIndex, animated: true, viewPosition: 0.5 }),
    );
  }, [jump, jumpIndex, placed, opensAt]);
  useEffect(() => {
    if (!marked) return;
    const timer = setTimeout(() => setMarked(null), 2200);
    return () => clearTimeout(timer);
  }, [marked]);

  // Reading: at the bottom of a conversation on screen, what arrives is read as it comes.
  const reading = active && placed && atEnd && !window.hasNewer && !window.unread;
  useEffect(() => {
    useLive.getState().setReading(reading ? id : null);
    return () => useLive.getState().setReading(null);
  }, [reading, id]);
  const newest = window.newest;
  const { readSeq } = useUnreadOf(conversation);
  useOpened(id, active);
  useEffect(() => {
    if (!reading || !newest || newest.seq <= readSeq) return;
    // A burst of arrivals is one request.
    const timer = setTimeout(() => void markRead(queryClient, id, newest.id).catch(() => {}), 150);
    return () => clearTimeout(timer);
  }, [reading, newest, readSeq, id, queryClient]);

  const readLabel = (message: chat.Message): string | undefined => {
    if (group)
      return message.readCount > 0
        ? t("message.readCount", { count: message.readCount })
        : undefined;
    const peer = peerOf(conversation, me.id);
    const peerSeq = peer ? cursors?.[peer.id] : undefined;
    return (peerSeq !== undefined && peerSeq >= message.seq) || message.readCount > 0
      ? t("message.read")
      : undefined;
  };

  const run = (work: Promise<unknown>) =>
    work.catch((error) =>
      toast.error(
        errorReason(error) === "MESSAGE_NOT_FOUND"
          ? t("message.notAvailable")
          : errorMessage(error, { namespace: "chat" }),
      ),
    );

  /** The first word in a direct conversation, in one tap. */
  const [waving, setWaving] = useState(false);
  const sayHello = async () => {
    const peer = peerOf(conversation, me.id);
    if (!peer) return;
    setWaving(true);
    try {
      const answer = await asAccount(() => messageClient().sendHello({ userId: peer.id }));
      if (answer?.message) storeCreated(queryClient, answer.message);
      if (answer) void fetchConversation(queryClient, id).catch(() => {});
    } catch (error) {
      // The two talked before (the history was cleared): a wave as an ordinary message does the same.
      if (errorReason(error) === "HELLO_NOT_FIRST") send(queryClient, id, { text: "👋" });
      else toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setWaving(false);
    }
  };

  /** Brings a message of this conversation on screen: the window around it is read when it is not held. */
  const jumpTo = (messageId: string) =>
    void run(
      showMessage(queryClient, id, messageId).then(() => useJump.getState().ask(id, messageId)),
    );
  /**
   * To the newest message, one's own that was just sent: the list counts as being at the end at once,
   * or it would hold what is on screen in place when the new row comes in, after this.
   */
  const toEnd = () => {
    setAtEnd(true);
    requestAnimationFrame(() => list.current?.scrollToOffset({ offset: 0, animated: true }));
  };

  const showTranslation = (messageId: string, shown: boolean) =>
    setTranslated((before) => {
      const next = new Set(before);
      if (shown) next.add(messageId);
      else next.delete(messageId);
      return next;
    });
  const translate = useTranslate(showTranslation);

  const abilities = menuFor
    ? abilitiesOf(menuFor, {
        myId: me.id,
        role: viewer?.role,
        writable,
        open: isOpen(conversation),
        accepted,
        editWindowSeconds,
      })
    : null;
  const icon = (Icon: typeof Pin, danger = false) => (
    <Icon size={20} color={danger ? colors.danger : colors.ink} />
  );
  const actions: SheetAction[] = [];
  if (menuFor && abilities) {
    const message = menuFor;
    if (abilities.reply)
      actions.push({
        key: "reply",
        label: t("message.reply"),
        icon: icon(Reply),
        onPress: () => setReplyTo(message),
      });
    if (abilities.copy && canCopy())
      actions.push({
        key: "copy",
        label: t("message.copy"),
        icon: icon(Copy),
        onPress: () =>
          void copyText(message.text).then(
            () => toast.success(t("toast.copied")),
            (error) => toast.error(errorMessage(error, { namespace: "chat" })),
          ),
      });
    if (abilities.translate && assists) {
      const shown = translated.has(message.id);
      const notYet = assists === "unknown" && !shown ? t("toast.featureUnknown") : undefined;
      actions.push({
        key: "translate",
        label: shown ? t("assist.hideTranslation") : t("assist.translate"),
        icon: icon(Languages),
        refused: notYet,
        onPress: () => {
          if (notYet) toast(notYet);
          else if (shown) showTranslation(message.id, false);
          else void translate(message);
        },
      });
    }
    if (abilities.edit)
      actions.push({
        key: "edit",
        label: t("message.edit"),
        icon: icon(Pencil),
        onPress: () => setEditing(message),
      });
    if (abilities.forward)
      actions.push({
        key: "forward",
        label: t("message.forward"),
        icon: icon(Forward),
        onPress: () => setForwarding(message),
      });
    if (abilities.pin)
      actions.push({
        key: "pin",
        label: message.pinned ? t("message.unpin") : t("message.pin"),
        icon: icon(message.pinned ? PinOff : Pin),
        onPress: () =>
          void run(
            asAccount(() => pinMessage(queryClient, message, !message.pinned)).then((answer) => {
              if (answer !== undefined)
                toast.success(message.pinned ? t("toast.unpinned") : t("toast.pinned"));
            }),
          ),
      });
    const own = personId(message.sender) === me.id;
    if (own && group && !anonymous && !message.deleted)
      actions.push({
        key: "read-by",
        label: t("message.readBy"),
        icon: icon(Eye),
        onPress: () => setReceiptsOf(message),
      });
    // Who reacted in a secret talk is only on the devices; the server's list is empty.
    if (message.reactions.length > 0 && !message.encrypted)
      actions.push({
        key: "reactions",
        label: t("message.reactions"),
        icon: icon(SmilePlus),
        onPress: () => setReactionsOf(message),
      });
    if (!own && !message.deleted && message.sender && message.kind !== chat.MessageKind.ENCRYPTED)
      actions.push({
        key: "report",
        label: t("message.report"),
        icon: icon(Flag),
        onPress: () => setReporting(message),
      });
    if (abilities.delete)
      actions.push({
        key: "delete",
        label: t("message.delete"),
        icon: icon(Trash2, true),
        destructive: true,
        onPress: () =>
          void confirm({
            title: t("message.deleteTitle"),
            description:
              personId(message.sender) === me.id
                ? t("message.deleteLead")
                : t("message.deleteOthersLead"),
            confirmLabel: t("message.delete"),
            danger: true,
            onConfirm: () => void run(deleteMessage(queryClient, message)),
          }),
      });
  }

  const renderRow = ({ item }: { item: Row }) => {
    switch (item.type) {
      case "day":
        return (
          <Text className="py-3 text-center text-xs font-black text-ink-faint">
            {dayLabel(item.at)}
          </Text>
        );
      case "unread":
        return (
          <View className="h-10 flex-row items-center gap-2 px-6">
            <View className="h-px flex-1 bg-brand" />
            <Text className="text-xs font-black text-brand">{t("message.unreadFrom")}</Text>
            <View className="h-px flex-1 bg-brand" />
            {summary.ask && <SummaryButton onPress={summary.ask} />}
          </View>
        );
      case "message": {
        const item_ = outgoing.find((entry) => entry.clientId === item.message.clientId);
        return (
          <View onLayout={(event) => heights.set(item.key, event.nativeEvent.layout.height)}>
            <MessageBubble
              message={item.message}
              marked={item.message.id === marked}
              myId={me.id}
              first={item.first}
              last={item.last}
              group={group}
              readLabel={
                personId(item.message.sender) === me.id ? readLabel(item.message) : undefined
              }
              pending={item.pending}
              canCall={canCall}
              once={once}
              canCallAgain={
                canCall && (isGroup(conversation) || Boolean(conversation.viewer?.reach?.calls))
              }
              onLongPress={() => setMenuFor(item.message)}
              onReact={(emoji) => void run(toggleReaction(queryClient, item.message, emoji))}
              onShowReactions={
                item.message.encrypted ? undefined : () => setReactionsOf(item.message)
              }
              below={
                translated.has(item.message.id) && !item.message.deleted ? (
                  <TranslationBlock
                    message={item.message}
                    onHide={() => showTranslation(item.message.id, false)}
                  />
                ) : undefined
              }
              onUnsent={() => {
                if (!item_) return;
                setUnsent(item_);
              }}
            />
          </View>
        );
      }
      case "gone":
        return <GoneRoom key={item.key} height={heights.get(item.key) ?? 0} />;
    }
  };

  return (
    <PovProvider
      value={{
        peer: peerOf(conversation, me.id),
        group,
        writable,
        answer: setAnsweringPov,
        jumpTo,
      }}
    >
      <Screen testID="conversation-screen">
        <KeyboardAvoidingView className="flex-1">
          <Header conversation={conversation} myId={me.id} onRequestPov={requestPov} />
          <PovBanner conversationId={id} myId={me.id} onOpen={jumpTo} />
          {secret && !pendingRequest && <SecretBanner conversation={conversation} myId={me.id} />}
          <View className="flex-1">
            {window.unread ? (
              <NotRead query={window.timeline} namespace="chat" />
            ) : opensAt === undefined ? (
              <Spinner />
            ) : rows.length === 0 ? (
              <EmptyState
                emoji={group ? "🎉" : "👋"}
                title={
                  group
                    ? t("empty.group.title")
                    : t("empty.direct.title", { name: titleOf(conversation, me.id) })
                }
                body={
                  !group
                    ? t("empty.direct.body")
                    : closed
                      ? closedText(conversation, closed)
                      : t("empty.group.body")
                }
                action={
                  !group && !secret && writable && !pendingRequest ? (
                    <Button testID="say-hello" loading={waving} onPress={() => void sayHello()}>
                      {t("hello.wave")}
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <>
                <FlashList
                  ref={list}
                  testID="message-list"
                  inverted
                  // Android turns an inverted list all the way round, its bar to the left edge.
                  showsVerticalScrollIndicator={Platform.OS !== "android"}
                  // With the keyboard up, a press on a message is a press on it, not only "close the keyboard".
                  keyboardShouldPersistTaps="handled"
                  data={rows}
                  CellRendererComponent={ListRow}
                  keyExtractor={(row) => row.key}
                  getItemType={(row) => row.type}
                  renderItem={renderRow}
                  // Rows are drawn anew when these change.
                  extraData={`${marked ?? ""} ${once.opening ?? ""}`}
                  // At the newest message what arrives pushes the others up; further up, and on the
                  // way back from the history, what is on screen stays where it is.
                  maintainVisibleContentPosition={{ disabled: atEnd && !window.hasNewer }}
                  onLoad={() => void place()}
                  onStartReached={window.loadNewer}
                  onStartReachedThreshold={0.5}
                  onEndReached={window.loadOlder}
                  onEndReachedThreshold={0.5}
                  onScroll={(event) => setAtEnd(event.nativeEvent.contentOffset.y <= AT_END_PX)}
                  scrollEventThrottle={100}
                  onScrollEndDrag={closeRooms}
                  onMomentumScrollEnd={closeRooms}
                  ListHeaderComponent={<View className="h-3" />}
                  ListFooterComponent={window.hasOlder ? <Spinner /> : <View className="h-3" />}
                />
                {!placed && (
                  <View className="absolute inset-0 bg-bg">
                    <Spinner />
                  </View>
                )}
              </>
            )}
            {!pendingRequest && <AiLeftOutBanner conversation={conversation} />}
          </View>
          <BotOffBanner peer={peerOf(conversation, me.id)} />
          {pendingRequest ? (
            <View className="gap-2 border-t border-line bg-surface px-4 py-3">
              <Text className="font-black text-ink">
                {t(secret ? "secret.requestTitle" : "request.title", {
                  name: titleOf(conversation, me.id),
                })}
              </Text>
              <Text className="text-sm text-ink-soft">
                {t(secret ? "secret.requestLead" : "request.lead")}
              </Text>
              <View className="flex-row gap-2">
                <Button
                  size="sm"
                  testID="request-accept"
                  onPress={() => void conversationActions.respond(conversation, true)}
                >
                  {t("request.accept")}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() =>
                    void conversationActions
                      .respond(conversation, false)
                      .then((done) => done && router.back())
                  }
                >
                  {t("request.decline")}
                </Button>
              </View>
            </View>
          ) : !closed ? (
            <Composer
              conversationId={id}
              myId={me.id}
              // One that disappeared meanwhile is not answered any more.
              replyTo={replyTo && isGone(replyTo) ? null : replyTo}
              editing={editing}
              requestLeft={viewer?.requestMessagesLeft ?? -1}
              group={isGroup(conversation)}
              secret={secret}
              among={anonymous ? { conversation, me } : undefined}
              onRequestPov={requestPov}
              mayShowOnce={(files) => mayShowOnce(conversation, me.id, files)}
              adds={adds}
              onDone={() => {
                setReplyTo(null);
                setEditing(null);
                toEnd();
              }}
            />
          ) : (
            <Text className="border-t border-line bg-surface px-4 py-4 text-center text-sm font-bold text-ink-soft">
              {closedText(conversation, closed)}
            </Text>
          )}
        </KeyboardAvoidingView>
        <ActionSheet
          visible={unsent !== null}
          title={
            unsent?.waiting ? tm("chat.waitingOptions") : (unsent?.error ?? t("message.failed"))
          }
          actions={[
            {
              key: "retry",
              label: t("message.retry"),
              icon: icon(RotateCw),
              onPress: () => unsent && retry(queryClient, unsent),
            },
            {
              key: "discard",
              label: t("message.discard"),
              icon: icon(Trash2, true),
              destructive: true,
              onPress: () => unsent && discard(unsent),
            },
          ]}
          onClose={() => setUnsent(null)}
        />
        {summary.sheet}
        {once.node}
        <ActionSheet visible={menuFor !== null} actions={actions} onClose={() => setMenuFor(null)}>
          {abilities?.react && menuFor && (
            <QuickReactions
              offer={MESSAGE_EMOJI}
              selected={ownReactions(menuFor)}
              label={(emoji) => t("message.reactWith", { emoji })}
              onPick={(emoji) => {
                const message = menuFor;
                setMenuFor(null);
                recordEmojiUse([emoji]);
                void run(toggleReaction(queryClient, message, emoji));
              }}
              onMore={() => {
                setReactingTo(menuFor);
                setMenuFor(null);
              }}
            />
          )}
        </ActionSheet>
        <EmojiPicker
          visible={reactingTo !== null}
          once
          {...MESSAGE_EMOJI}
          selected={reactingTo ? ownReactions(reactingTo) : undefined}
          onPick={(emoji) => {
            const message = reactingTo;
            if (message) void run(toggleReaction(queryClient, message, emoji));
          }}
          onClose={() => setReactingTo(null)}
        />
        {canAskPov && (
          <PovRequestSheet
            visible={askingPov}
            conversationId={id}
            peer={peerOf(conversation, me.id)}
            onClose={() => setAskingPov(false)}
            onSent={toEnd}
          />
        )}
        <PovAnswerSheet
          conversationId={id}
          requestId={answeringPov}
          onClose={() => setAnsweringPov(null)}
          onSent={toEnd}
        />
        <ForwardSheet message={forwarding} onClose={() => setForwarding(null)} />
        <ReceiptsSheet message={receiptsOf} onClose={() => setReceiptsOf(null)} />
        <ReactionsSheet message={reactionsOf} onClose={() => setReactionsOf(null)} />
        <ReportSheet
          subject={reporting && { type: common.SubjectType.CHAT_MESSAGE, id: reporting.id }}
          attached={
            reporting?.encrypted
              ? `${nameOf({ user: who(reporting.sender) })}: ${reporting.stamp ? `[${reporting.stamp.name}]` : reporting.text}`
              : undefined
          }
          onClose={() => setReporting(null)}
        />
      </Screen>
    </PovProvider>
  );
}
