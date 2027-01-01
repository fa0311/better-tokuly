import { useQueryClient } from "@tanstack/react-query";
import { chat, common, errorReason, identity, toMillis } from "@tokuly/api";
import { REFUSED, refusedBy } from "@tokuly/core/actions";
import {
  abilitiesOf,
  canWrite,
  emptyTalk,
  isAnonymous,
  isGroup,
  isOpen,
  isSecret,
  mayShowOnce,
  peerOf,
  personId,
  type Row,
  readersOf,
  requestOf,
  storeCreated,
  viewerShown,
  whoById,
  whyNotWrite,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { readsHere } from "@tokuly/core/notifications/said-here";
import { router } from "expo-router";
import {
  Camera,
  Eye,
  Images,
  Info,
  MoreVertical,
  Phone,
  Pin,
  Search,
  Timer,
} from "lucide-react-native";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { type HostInstance, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { UserName, useHandleOf, useNameOf } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { FlashList, type FlashListRef } from "#/components/list";
import { ListRow } from "#/components/list-row";
import { copyLine, type LineAction, type LineMenuContent, LineMenus } from "#/components/message";
import { OfflineLine, useOnline } from "#/components/offline-note";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { goBack, ScreenHeader } from "#/components/screen-header";
import { ScrollView } from "#/components/scroll-view";
import { useKeepsFoot } from "#/components/stands-on-top";
import { toast } from "#/components/toast";
import { recordEmojiUse } from "#/features/emoji/data";
import { EmojiPicker } from "#/features/emoji/picker";
import { QuickReactions } from "#/features/emoji/quick-reactions";
import { ActionButtons, useSlotActions } from "#/features/engagement/action-tiles";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useFriendActions } from "#/features/friends/actions";
import { useFriendsById, useFriendsKnown } from "#/features/map/data";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { useNowUntil } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { useJoinAsked } from "#/lib/join-asked";
import { useLookedAt } from "#/lib/looked-at";
import { realtime } from "#/lib/realtime";
import { explain, say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { AiLeftOutBanner } from "./ai-consent-switch";
import { AnonymousMark } from "./anonymous";
import { TranslationBlock, useTranslate } from "./assist";
import { BotOffBanner } from "./bot";
import { joinCall, startCall, useActiveCallId } from "./calls/session";
import { useVideoCall } from "./calls/video-call";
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
import { MessageWords } from "./message-words";
import { useNamedLink } from "./named-link";
import { useOpening } from "./opening";
import { discard, retry, send, useOutgoing } from "./outbox";
import { JumpToLatest, TypingPill } from "./over-list";
import { PovAnswerSheet, PovProvider, PovRequestSheet } from "./pov";
import { RequestSteps, RequestWaits } from "./request-steps";
import { reportEvidence } from "./secret/evidence";
import { useShown } from "./secret/shown";
import { SummaryButton, useSummary } from "./summary";
import { UnderTalkHead } from "./talk-bars";
import { closedText, contentText, dayLabel, useTitleOf } from "./text";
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
  if (notRead(conversation) || !conversation.data) {
    const back = (
      <Button center variant="secondary" onPress={() => goBack("/chats")}>
        {t("gone.back")}
      </Button>
    );
    return (
      <Screen>
        <ScreenHeader fallback="/chats">{null}</ScreenHeader>
        <NotRead query={conversation} namespace="chat" gone={back} />
      </Screen>
    );
  }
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
  const videoCall = useVideoCall(conversation);
  const entries: SheetAction[] = [
    ...(groupActions.call ? [videoCall(groupActions.call)] : []),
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
      {/* Drawn by hand: the name in a conversation's bar. */}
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
              <Eye size={12} color={colors["word-success"]} />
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
      // Until the friends are read, what only one has keeps its place: unseen in the bar, dimmed in the menu.
      relationship: friend
        ? identity.Relationship.FRIENDS
        : known
          ? identity.Relationship.NONE
          : "unknown",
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
  const videoCall = useVideoCall(conversation);
  const calling = offers.front.find(({ id }) => id === "call");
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
        entries={[...(calling ? [videoCall(calling)] : []), ...more, ...entries]}
      />
      {sheets}
    </>
  );
}

/**
 * Starts a voice call. One that runs is joined from its bar (`CallBanner`), and this keeps its room unseen
 * meanwhile, as on the web. Not there where calls are off, or before a request is
 * accepted, or among personas. It keeps its room while
 * the server is asked whether it has calls, and says so when it could not be asked.
 */
function CallButton({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { has: calls, reading } = useFeature("callsEnabled");
  const running = useLive((state) =>
    conversation.activeCallId ? state.calls[conversation.activeCallId] : undefined,
  );
  const accepted = conversation.viewer?.requestState === chat.RequestState.ACCEPTED;
  const uncallable = isSecret(conversation) || isAnonymous(conversation);
  const mine = useActiveCallId();
  useJoinAsked(running?.id ?? "", accepted && mine !== running?.id, () => {
    if (running) void joinCall(queryClient, running);
  });
  if (!calls || !canWrite(conversation) || !accepted || uncallable) return null;
  return (
    <IconButton
      look="bar"
      testID="conversation-call"
      label={t("call.startVoice")}
      hidden={reading || Boolean(conversation.activeCallId)}
      refused={calls === "unknown" ? t("call.toast.unknown") : undefined}
      onPress={() => void startCall(queryClient, conversation.id, false)}
      icon={<Phone size={22} color={colors.ink} />}
    />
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
  const queryClient = useQueryClient();
  const lookedAt = useLookedAt();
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
  // The newest message stands on the field: what stays over the pages hangs under the bars.
  const talk = useRef<HostInstance>(null);
  const keepsFoot = useKeepsFoot(talk);
  // A message asked for from search, pins or media: the timeline holds it by now.
  const id = conversation.id;
  const once = useOnceViewer();
  const jump = useJump((state) => (state.target?.conversationId === id ? state.target : null));
  // The list is upside down, the newest message first: that end is where it starts, so it opens
  // there without a scroll, whatever the heights of the rows above turn out to be.
  const opening = useOpening(list, {
    rows: [...window.rows].reverse(),
    ready: !window.unread && !window.settling,
    asked: jump?.messageId,
  });
  const { rows, placed, atEnd, setAtEnd } = opening;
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
  /** The message the box answers or edits: one at a time. */
  const [about, setAbout] = useState<{ how: "reply" | "edit"; message: chat.Message } | null>(null);
  // What the message sheet opens: each is a sheet of its own, about one message.
  const [forwarding, setForwarding] = useState<chat.Message | null>(null);
  const [reporting, setReporting] = useState<chat.Message | null>(null);
  // Of a secret talk: what a link in it leads to is not asked of the server.
  const reportedLink = useNamedLink(reporting?.encrypted ? undefined : reporting?.text);
  const evidence = useMemo(() => {
    const account = currentAccount();
    return reporting && account ? reportEvidence(reporting, account) : undefined;
  }, [reporting]);
  const [receiptsOf, setReceiptsOf] = useState<chat.Message | null>(null);
  const [reactionsOf, setReactionsOf] = useState<chat.Message | null>(null);
  /** The message an emoji is being chosen for, past the quick ones. */
  const [reactingTo, setReactingTo] = useState<chat.Message | null>(null);
  /** Messages whose translation is shown, while the conversation is open. */
  const [translated, setTranslated] = useState<ReadonlySet<string>>(new Set());
  const [askingPov, setAskingPov] = useState(false);
  const [answeringPov, setAnsweringPov] = useState<string | null>(null);

  const viewer = conversation.viewer;
  const group = isGroup(conversation);
  const accepted = viewer?.requestState === chat.RequestState.ACCEPTED;
  const pendingRequest = requestOf(conversation) === "asks";
  const requestLeft = viewer?.requestMessagesLeft ?? -1;
  // A silence that ends by itself opens the box again.
  const silencedUntil = viewer?.silencedUntil && toMillis(viewer.silencedUntil);
  const closed = whyNotWrite(conversation, useNowUntil(silencedUntil));
  const writable = closed === undefined;
  const says = emptyTalk(conversation, closed);
  // One that disappeared or was unsent meanwhile is neither answered nor edited any more.
  const answered = window.stillThere(about?.message) ? about : null;
  // A POV is asked of the one other person, or of everyone in a group, by someone who may write there;
  // a secret talk and an anonymous group have neither calls nor POVs.
  const anonymous = isAnonymous(conversation);
  const canAskPov = writable && accepted && !secret && !anonymous;
  const canCall = canAskPov;
  const requestPov = canAskPov ? () => setAskingPov(true) : undefined;
  const adds = useChatAdds(conversation, me?.id ?? "", canAskPov);

  // Co-presence: "has the conversation open", repeated while it is looked at.
  useEffect(() => {
    if (!lookedAt) return;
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
  }, [id, lookedAt]);

  // The message asked for is marked for a moment; the list scrolls to it, unless it opened there.
  const [marked, setMarked] = useState<string | null>(null);
  const openedThere = useRef(false);
  const jumpIndex = jump ? rowOf(jump.messageId) : -1;
  useEffect(() => {
    if (!jump || jumpIndex < 0 || !placed) return;
    useJump.getState().done();
    setMarked(jump.messageId);
    if (opening.messageId === jump.messageId && !openedThere.current) {
      openedThere.current = true;
      return;
    }
    requestAnimationFrame(() =>
      list.current?.scrollToIndex({ index: jumpIndex, animated: true, viewPosition: 0.5 }),
    );
  }, [jump, jumpIndex, placed, opening.messageId]);
  useEffect(() => {
    if (!marked) return;
    const timer = setTimeout(() => setMarked(null), 2200);
    return () => clearTimeout(timer);
  }, [marked]);

  // Reading: at the bottom of a conversation that is looked at, what arrives is read as it comes.
  const reading = lookedAt && placed && atEnd && !window.hasNewer && !window.unread;
  useEffect(() => {
    if (!reading) return;
    useLive.getState().startReading(id);
    const read = readsHere(`/chat/${id}`);
    return () => {
      useLive.getState().stopReading(id);
      read();
    };
  }, [reading, id]);
  const newest = window.newest;
  /** The newest message there was when the reader was last at the end. */
  const leftAt = useRef<bigint>(undefined);
  if (newest && ((atEnd && !window.hasNewer) || leftAt.current === undefined))
    leftAt.current = newest.seq;
  const { readSeq } = useUnreadOf(conversation);
  useOpened(id, lookedAt);
  useEffect(() => {
    if (!reading || !newest || newest.seq <= readSeq) return;
    // A burst of arrivals is one request.
    const timer = setTimeout(() => void markRead(queryClient, id, newest.id).catch(() => {}), 150);
    return () => clearTimeout(timer);
  }, [reading, newest, readSeq, id, queryClient]);

  const run = (work: Promise<unknown>) =>
    work.catch(
      refusedBy((error) =>
        toast.error(
          errorReason(error) === "MESSAGE_NOT_FOUND"
            ? t("message.notAvailable")
            : errorMessage(error, { namespace: "chat" }),
        ),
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
   * or it would hold what is on screen in place when the new row comes in, after this. From the history
   * the newest are read first.
   */
  const toEnd = async () => {
    if (window.hasNewer && (await run(window.showNewest())) === REFUSED) return;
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

  const abilitiesFor = (message: chat.Message) =>
    abilitiesOf(message, {
      myId: me.id,
      role: viewer?.role,
      writable,
      open: isOpen(conversation),
      accepted,
      editWindowSeconds,
    });
  /** What this talk lets the viewer do to a message. */
  const menuOf = (message: chat.Message): LineMenuContent => {
    const can = abilitiesFor(message);
    const own = personId(message.sender) === me.id;
    const shown = translated.has(message.id);
    const notYet = assists === "unknown" && !shown ? t("toast.featureUnknown") : undefined;
    const offered: (LineAction | false)[] = [
      can.reply && { key: "reply", onPress: () => setAbout({ how: "reply", message }) },
      ...(can.copy ? copyLine(message.text) : []),
      can.translate &&
        Boolean(assists) && {
          key: shown ? "hideTranslation" : "translate",
          refused: notYet,
          onPress: () => {
            if (notYet) explain(notYet);
            else if (shown) showTranslation(message.id, false);
            else void translate(message);
          },
        },
      can.edit && { key: "edit", onPress: () => setAbout({ how: "edit", message }) },
      can.forward && { key: "forward", onPress: () => setForwarding(message) },
      can.pin && {
        key: message.pinned ? "unpin" : "pin",
        onPress: () =>
          void run(
            asAccount(() => pinMessage(queryClient, message, !message.pinned)).then((answer) => {
              if (answer !== undefined)
                say(CHAT_ANSWERS, message.pinned ? "toast.unpinned" : "toast.pinned");
            }),
          ),
      },
      own &&
        group &&
        !anonymous &&
        !message.deleted && { key: "readBy", onPress: () => setReceiptsOf(message) },
      // Who reacted in a secret talk is only on the devices; the server's list is empty.
      message.reactions.length > 0 &&
        !message.encrypted && { key: "reactions", onPress: () => setReactionsOf(message) },
      !own &&
        !message.deleted &&
        Boolean(message.sender) &&
        message.kind !== chat.MessageKind.ENCRYPTED && {
          key: "report",
          onPress: () => setReporting(message),
        },
      can.delete && {
        key: "delete",
        label: t("message.delete"),
        onPress: () =>
          void confirm({
            title: t("message.deleteTitle"),
            description: own ? t("message.deleteLead") : t("message.deleteOthersLead"),
            confirmLabel: t("message.delete"),
            danger: true,
            send: () => run(deleteMessage(queryClient, message)),
          }),
      },
    ];
    return {
      id: message.id,
      title: own ? t("people.you") : nameOf({ user: who(message.sender) }),
      description: <MessageWords message={message} reader={{ myId: me.id, who }} />,
      actions: offered.filter((action) => action !== false),
      quick: can.react
        ? (close) => (
            <QuickReactions
              offer={MESSAGE_EMOJI}
              selected={ownReactions(message)}
              label={(emoji) => t("message.reactWith", { emoji })}
              onPick={(emoji) => {
                close();
                recordEmojiUse([emoji]);
                void run(toggleReaction(queryClient, message, emoji));
              }}
              onMore={() => {
                setReactingTo(message);
                close();
              }}
            />
          )
        : undefined,
    };
  };

  const renderRow = ({ item }: { item: Row }) => {
    switch (item.type) {
      case "day":
        return (
          <View className="items-center py-2">
            {/* Drawn by hand: the day between two messages, which is no chip: nothing is chosen with it. */}
            <Text className="overflow-hidden rounded-full bg-surface-2 px-3 py-1 text-xs font-bold text-ink-soft">
              {dayLabel(item.at)}
            </Text>
          </View>
        );
      case "unread":
        return (
          <View className="h-10 flex-row items-center gap-2 px-6">
            <View className="h-0.5 flex-1 rounded-full bg-pink/40" />
            <Text className="text-xs font-black text-pink">{t("message.unreadFrom")}</Text>
            <View className="h-0.5 flex-1 rounded-full bg-pink/40" />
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
              readers={readersOf(conversation, item.message, cursors, me.id)}
              onShowReaders={group && !anonymous ? () => setReceiptsOf(item.message) : undefined}
              pending={item.pending}
              canCall={canCall}
              once={once}
              mayVote={item.message.poll && abilitiesFor(item.message).react}
              mayEndPoll={item.message.poll && abilitiesFor(item.message).delete}
              canCallAgain={
                canCall && (isGroup(conversation) || Boolean(conversation.viewer?.reach?.calls))
              }
              menu={() => menuOf(item.message)}
              onReact={
                item.message.reactions.length > 0 && abilitiesFor(item.message).react
                  ? (emoji) => void run(toggleReaction(queryClient, item.message, emoji))
                  : undefined
              }
              onJump={jumpTo}
              onWave={
                writable && !pendingRequest
                  ? () => {
                      send(queryClient, id, { text: "👋" });
                      toEnd();
                    }
                  : undefined
              }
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
              onUnsent={(what) => {
                if (!item_) return;
                if (what === "retry") retry(queryClient, item_);
                else discard(item_);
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
          <UnderTalkHead
            conversation={conversation}
            myId={me.id}
            asks={pendingRequest}
            onJump={jumpTo}
          >
            {(room) => (
              <View ref={talk} collapsable={false} onLayout={keepsFoot} className="flex-1">
                {window.unread ? (
                  <NotRead query={window.timeline} namespace="chat" />
                ) : !opening.decided ? (
                  <Spinner />
                ) : rows.length === 0 ? (
                  // Scrolls and is tapped as the messages are: a tap puts the keyboard away.
                  <ScrollView contentContainerClassName="grow justify-center">
                    <EmptyState
                      emoji={group ? "🎉" : "👋"}
                      title={
                        group
                          ? t("empty.group.title")
                          : closed
                            ? closedText(conversation, closed)
                            : t(says === "waits" ? "empty.direct.waits" : "empty.direct.title", {
                                name: titleOf(conversation, me.id),
                              })
                      }
                      body={
                        !group
                          ? says === "greets"
                            ? t("empty.direct.body")
                            : undefined
                          : closed
                            ? closedText(conversation, closed)
                            : t("empty.group.body")
                      }
                      action={
                        !group && says === "greets" ? (
                          <Button
                            testID="say-hello"
                            variant="lime"
                            size="lg"
                            loading={waving}
                            onPress={() => void sayHello()}
                          >
                            {t("hello.wave")}
                          </Button>
                        ) : undefined
                      }
                    />
                  </ScrollView>
                ) : (
                  <>
                    <LineMenus
                      holds={(messageId) =>
                        rows.some(
                          (row) =>
                            row.type === "message" &&
                            row.message.id === messageId &&
                            !row.message.deleted,
                        )
                      }
                    >
                      <FlashList
                        ref={list}
                        testID="message-list"
                        inverted
                        // Android turns an inverted list all the way round, its bar to the left edge.
                        showsVerticalScrollIndicator={Platform.OS !== "android"}
                        // The end of an inverted list is its top: messages that do not fill the screen stand there.
                        contentContainerStyle={{
                          flexGrow: 1,
                          justifyContent: "flex-end",
                          paddingBottom: room,
                        }}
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
                        onLoad={() => void opening.place()}
                        onStartReached={placed ? window.loadNewer : undefined}
                        onStartReachedThreshold={0.5}
                        onEndReached={placed ? window.loadOlder : undefined}
                        onEndReachedThreshold={0.5}
                        onScroll={(event) =>
                          setAtEnd(event.nativeEvent.contentOffset.y <= AT_END_PX)
                        }
                        scrollEventThrottle={100}
                        onScrollEndDrag={closeRooms}
                        onMomentumScrollEnd={closeRooms}
                        ListHeaderComponent={<View className="h-3" />}
                        ListFooterComponent={
                          window.hasOlder ? <Spinner /> : <View className="h-3" />
                        }
                      />
                    </LineMenus>
                    {!placed && (
                      <View className="absolute inset-0 bg-bg">
                        <Spinner />
                      </View>
                    )}
                  </>
                )}
                {!pendingRequest && <AiLeftOutBanner conversation={conversation} room={room} />}
                <TypingPill conversation={conversation} myId={me.id} />
                {placed && rows.length > 0 && (!atEnd || window.hasNewer) && (
                  <JumpToLatest
                    count={window.arrivedAfter(leftAt.current ?? 0n)}
                    onPress={() => void toEnd()}
                  />
                )}
              </View>
            )}
          </UnderTalkHead>
          <BotOffBanner peer={peerOf(conversation, me.id)} />
          {pendingRequest ? (
            <View className="gap-2 border-t border-line bg-surface px-4 py-3">
              <Text className="text-center font-black text-ink">
                {t(secret ? "secret.requestTitle" : "request.title", {
                  name: titleOf(conversation, me.id),
                })}
              </Text>
              <Text className="text-center text-sm text-ink-soft">
                {t(secret ? "secret.requestLead" : "request.lead")}
              </Text>
              <View className="flex-row justify-center gap-2 pt-1">
                <RequestSteps conversation={conversation} onGone={() => router.back()} />
              </View>
            </View>
          ) : !closed ? (
            <Composer
              conversationId={id}
              myId={me.id}
              replyTo={answered?.how === "reply" ? answered.message : null}
              editing={answered?.how === "edit" ? answered.message : null}
              requestLeft={requestLeft}
              waits={
                requestLeft >= 0 && (
                  <RequestWaits conversation={conversation} onGone={() => router.back()} />
                )
              }
              group={isGroup(conversation)}
              secret={secret}
              among={anonymous ? { conversation, me } : undefined}
              onRequestPov={requestPov}
              mayShowOnce={(files) => mayShowOnce(conversation, me.id, files)}
              adds={adds}
              onCancel={() => setAbout(null)}
              onSent={() => void toEnd()}
            />
          ) : (
            <Text className="border-t border-line bg-surface px-4 py-4 text-center text-sm font-bold text-ink-soft">
              {closedText(conversation, closed)}
            </Text>
          )}
        </KeyboardAvoidingView>
        {summary.sheet}
        {once.node}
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
          label={
            reporting
              ? `${nameOf({ user: who(reporting.sender) })}: ${contentText(reporting, { myId: me.id, who }, reportedLink)}`
              : undefined
          }
          evidence={evidence}
          onClose={() => setReporting(null)}
        />
      </Screen>
    </PovProvider>
  );
}
