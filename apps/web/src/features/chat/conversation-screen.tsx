import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { chat, common, errorReason, toMillis } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import {
  arrivedAfter,
  buildRows,
  emptyTalk,
  goneRowsAfter,
  goneRowsNear,
  hasRooms,
  isAnonymous,
  isGroup,
  isSecret,
  isVisual,
  NO_GONE_ROWS,
  OPENS_BEHIND_MS,
  opensBehind,
  peerOf,
  personId,
  reachedSeq,
  requestOf,
  signed,
  stillThere,
  viewerIn,
  viewerShown,
  whyNotWrite,
} from "@tokuly/core/chat";
import { readsHere } from "@tokuly/core/notifications/said-here";
import { showSecret } from "@tokuly/secret-talk/view";
import {
  type DragEvent,
  type HTMLAttributes,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { LineMenus } from "#/components/message";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, FillPage } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { useCreateSubject } from "#/features/create/store";
import { useQuickEmoji } from "#/features/emoji/quick";
import { ReportDialog } from "#/features/engagement";
import { useFriendsById } from "#/features/map/data";
import { MediaViewer, type ViewerItem } from "#/features/media";
import { useInvitations } from "#/features/spaces/hangout/data";
import { StampSheet } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { useLookedAt } from "#/lib/looked-at";
import { useHeadOfPage } from "#/lib/under-bar";
import { closeOver } from "#/lib/unsent";
import { useNowUntil } from "#/lib/use-now-until";
import { useTranslation } from "#/lib/use-translation";
import { useVisitSheet, useVisitState } from "#/lib/visit";
import { useMe } from "#/stores/session";
import { useHideTabBar } from "#/stores/shell";
import { AiLeftOutBanner } from "./ai-consent-switch";
import { messageClient, useCapabilities, useCapabilitiesRead } from "./api";
import { AssistConsent } from "./assist";
import { BotOffBanner } from "./bot";
import { Composer } from "./composer";
import { ConversationHeader, JumpToLatest, RequestBar, TypingPill } from "./conversation-chrome";
import {
  type ConversationContextValue,
  ConversationProvider,
  type MediaTarget,
} from "./conversation-context";
import { type ConversationDialog, ConversationDialogs } from "./conversation-dialogs";
import { fetchConversation, useConversation, useOpened, useUnreadOf } from "./conversations";
import { EmojiDialog } from "./emoji-picker";
import { errorMessage } from "./errors";
import { ForwardDialog } from "./forward-dialog";
import { GroupInvitation } from "./group-invitation";
import { GroupRoomFoot } from "./group-room";
import { InfoPanel, type PanelKind } from "./info-panel";
import { useLeftAt } from "./left-at";
import { useLive } from "./live";
import { LocationViewDialog } from "./location-dialog";
import { useSecretPeople } from "./members";
import { MessageList, type MessageListHandle } from "./message-list";
import { ReactionsSheet, ReceiptsSheet } from "./message-sheets";
import {
  catchUp,
  loadNewer,
  loadOlder,
  markRead,
  showMessage,
  showNewest,
  storeCreated,
  useMessageActions,
  useTimeline,
} from "./messages";
import { useNamedLink } from "./named-link";
import type { Opening } from "./opening";
import { send, useOutgoing } from "./outbox";
import { MediaPanel, PinnedPanel, SearchPanel, SidePanel } from "./panels";
import { previewMessage } from "./pending-message";
import { useWho } from "./people";
import { PovRequestDialog } from "./pov";
import { PovCamera } from "./pov-camera";
import { showConversation } from "./presence";
import { useChatSentences } from "./preview";
import { reportEvidence } from "./secret/evidence";
import { SecretViewer } from "./secret/files";
import {
  peopleOf,
  secretTalks,
  useSecretPlain,
  useTalkDevices,
  useTalkStatus,
  useWaitedFor,
} from "./secret/talk";
import { type Missed, useSummary } from "./summary";
import { UnderTalkHead } from "./talk-bars";
import { useOnceViewer } from "./view-once";

/**
 * One conversation: its messages, the composer, and everything that can be
 * done in it. Full screen on phones (it covers the tab bar, like every chat
 * app), the right-hand pane on wide screens.
 */
export function ConversationScreen({
  conversationId,
  opening = {},
  column = false,
}: {
  conversationId: string;
  opening?: Opening;
  /** It is one column of the deck beside others. */
  column?: boolean;
}) {
  const { t } = useTranslation("chat");
  const navigate = useNavigate();
  const me = useMe()?.user;
  const conversation = useConversation(conversationId);
  // Asked into a group and not in it yet, the person sees who asks.
  const invitations = useInvitations();
  const invitation = invitations.data?.find((asked) => asked.conversationId === conversationId);

  // It may be no longer the viewer's (left, removed, hidden or declined meanwhile). The header keeps
  // its place while the conversation is read, and when it is not there.
  if (!me || notRead(conversation) || !conversation.data)
    return (
      <ScreenFrame>
        <FillPage width="full" back="/chat" beside className="min-w-0 flex-1">
          {!me || conversation.isPending || invitations.isPending ? (
            <PaneSpinner />
          ) : invitation ? (
            <GroupInvitation invitation={invitation} />
          ) : (
            <div className="grid min-h-0 flex-1 place-items-center">
              <NotRead
                query={[conversation, invitations]}
                namespace="chat"
                gone={
                  <Button onClick={() => void navigate({ to: "/chat", search: {} })}>
                    {t("gone.back")}
                  </Button>
                }
              />
            </div>
          )}
        </FillPage>
      </ScreenFrame>
    );
  return (
    <OpenConversation
      conversation={conversation.data}
      account={me}
      opening={opening}
      column={column}
    />
  );
}

function ScreenFrame({
  children,
  ...props
}: { children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  // A conversation takes the phone's whole height: its composer sits where the tab bar would be.
  useHideTabBar();
  return (
    <div className="flex h-full bg-bg" {...props}>
      {children}
    </div>
  );
}

/** The message that is answered or edited in the box. */
interface Answering {
  how: "reply" | "edit";
  message: chat.Message;
}

function OpenConversation({
  conversation,
  account,
  opening = {},
  column,
}: {
  conversation: chat.Conversation;
  /** The viewer's account; the others here may see a persona. */
  account: common.UserSummary;
  opening?: Opening;
  column: boolean;
}) {
  const head = useHeadOfPage<HTMLDivElement>();
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { attachmentsText, closedText, contentText } = useChatSentences();
  const who = useWho(conversation.id);
  const me = viewerShown(conversation, account, who);
  const reader = { myId: me.id, who };
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const capabilities = useCapabilities();
  // Unread is quiet: what this server offers is only waited for, and the conversation is whole without it.
  const capabilitiesRead = useCapabilitiesRead();
  const actions = useMessageActions();
  const lookedAt = useLookedAt();
  const conversationId = conversation.id;
  const { left, keep } = useLeftAt(conversationId);
  // Come back to, it opens where it was left, whatever message its address names.
  const opensAt = left?.messageId ?? opening.messageId;
  const timeline = useTimeline(conversationId, opensAt);
  const outgoing = useOutgoing(conversationId);
  const list = useRef<MessageListHandle>(null);

  /** What the box is for, when not for something new. */
  const [answering, setAnswering] = useVisitState<Answering | undefined>(
    `answering ${conversationId}`,
    undefined,
  );
  const [panel, setPanel] = useState<PanelKind | null>(null);
  const panelBody = useRef<HTMLDivElement>(null);
  /** Another panel in the place of the one that is open. */
  const showPanel = (next: PanelKind) => {
    if (next !== panel) closeOver(panelBody.current, () => setPanel(next));
  };
  const [dialog, setDialog] = useState<ConversationDialog>(null);
  const [focus, setFocus] = useState<{ id?: string; nonce: number }>({
    id: left ? undefined : opening.messageId,
    nonce: 0,
  });
  const friends = useFriendsById();
  useCreateSubject(() =>
    isAnonymous(conversation)
      ? {}
      : isGroup(conversation)
        ? { group: conversationId }
        : { friend: friends[peerOf(conversation, me.id)?.id ?? ""]?.user },
  );
  const [atEnd, setAtEnd] = useState(true);
  const [arrived, setArrived] = useState(0);
  const [media, setMedia] = useState<{
    /** The message whose they are, when it is a secret talk's. */
    sealed?: chat.Message;
    items: ViewerItem[];
    index: number | null;
  }>({
    items: [],
    index: null,
  });
  const [stampId, setStampId] = useState<string>();
  const [place, setPlace] = useState<chat.LocationShare | null>(null);
  const [reacting, setReacting] = useState<chat.Message | null>(null);
  const [forwarding, setForwarding] = useState<chat.Message | null>(null);
  const [reporting, setReporting] = useState<chat.Message | null>(null);
  const evidence = useMemo(
    () => (reporting ? reportEvidence(reporting, me.id) : undefined),
    [reporting, me.id],
  );
  const reportedLink = useNamedLink(reporting?.text, conversation);
  const [removing, setRemoving] = useState<chat.Message | null>(null);
  const reactionsOf = useVisitSheet<chat.Message>(`reactions in talk ${conversationId}`);
  const receiptsOf = useVisitSheet<chat.Message>(`receipts in talk ${conversationId}`);
  const [askingPov, setAskingPov] = useState(false);
  const [answeringPov, setAnsweringPov] = useState<string>();
  const [dropped, setDropped] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  /** Where "unread from here" goes: the viewer's read position when the conversation was opened (`null`: nothing was unread). */
  const [missed, setMissed] = useState<Missed | null>();
  const summary = useSummary(conversation, missed);

  const viewer = conversation.viewer;
  const accepted = viewer?.requestState === chat.RequestState.ACCEPTED;
  const pendingRequest = requestOf(conversation) === "asks";
  const toList = () => void navigate({ to: "/chat", search: {} });
  // A silence that ends by itself opens the box again.
  const silencedUntil = viewer?.silencedUntil && toMillis(viewer.silencedUntil);
  const closed = whyNotWrite(conversation, useNowUntil(silencedUntil));
  const writable = closed === undefined;
  const group = isGroup(conversation);
  // Opened at a message the held timeline does not have (the conversation was open before): the
  // window around it is read first, and the list opens there instead of moving there.
  const [finding, setFinding] = useState(
    () =>
      opensAt !== undefined &&
      timeline.data !== undefined &&
      !timeline.data.messages.some((message) => message.id === opensAt),
  );
  // More was said than the held window has, and it is on its way: the list opens once it is there.
  const [late, setLate] = useState(false);
  const [settled, setSettled] = useState(false);
  const behind =
    !settled && !late && opensBehind(timeline.data, conversation.lastSeq, timeline.fetchStatus);
  if (!settled && timeline.data && !behind) setSettled(true);
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), OPENS_BEHIND_MS);
    return () => clearTimeout(timer);
  }, []);
  const loaded = finding || behind ? undefined : timeline.data;
  const messages = loaded?.messages ?? [];
  const hasNewer = loaded?.hasNewer ?? false;
  // What disappears while the conversation is open leaves its room: nothing being read moves.
  const [gone, setGone] = useState(NO_GONE_ROWS);
  if (loaded && gone.seen !== loaded.messages) setGone(goneRowsAfter(gone, loaded.messages));

  // ── A secret talk: its keys are brought up to date when it opens (and once it is accepted) ──
  const secret = isSecret(conversation);
  const secretPlain = useSecretPlain(conversationId);
  const talkStatus = useTalkStatus(conversationId);
  const talkDevices = useTalkDevices(conversationId);
  const secretPeople = useSecretPeople(conversation);
  const pair = peopleOf(conversation)?.join();
  useEffect(() => {
    if (secret && accepted) secretTalks.sync(conversationId, pair?.split(","), me.id);
  }, [secret, accepted, conversationId, pair, me.id]);

  // One's own message that the server has and this browser did not read back yet: the bubble that is
  // on its way stands for it, so it does not turn into a placeholder in between.
  const underWay = new Set(secret ? outgoing.map((item) => item.clientId) : []);
  const stored = messages.filter(
    (message) => !underWay.has(message.clientId) || personId(message.sender) !== me.id,
  );
  const waitedFor = useWaitedFor(secret ? stored : [], {
    plain: secretPlain,
    status: talkStatus,
    myId: me.id,
    hasNewer,
  });
  const shown = secret
    ? showSecret(stored, {
        plain: secretPlain,
        status: talkStatus,
        myId: me.id,
        people: secretPeople,
        words: {
          unreadable: t("secret.unreadable"),
          before: t("secret.before"),
          decrypting: t("secret.decrypting"),
          attachments: attachmentsText,
          device: (change, person) =>
            personId(person) === me.id
              ? t(`secret.devices.${change}You`)
              : t(`secret.devices.${change}`, {
                  name: nameOf({ user: who(person) }) || t("people.someone"),
                }),
        },
        devices: talkDevices,
        hasOlder: loaded?.hasOlder ?? false,
        hasNewer,
        waitedFor,
        origins: [window.location.origin],
      })
    : signed(messages, conversation);

  // ── Co-presence: "has the conversation open", while it is looked at (in any of the deck's columns) ──
  useEffect(() => {
    if (!lookedAt) return;
    return showConversation(conversationId);
  }, [conversationId, lookedAt]);

  // ── Reading ──
  const unread = useUnreadOf(conversation);
  useOpened(conversationId, lookedAt);
  // "Unread from here" marks where the viewer had read to when the conversation opened. It is settled
  // before the first messages are drawn, so the list can open on it.
  if (missed === undefined && loaded && viewer)
    setMissed(unread.count > 0 ? { after: unread.readSeq, count: unread.count } : null);

  // "Read" means it was on screen: the read position follows the newest message the reader has actually
  // had in view while they looked at the page, and moves on as they scroll.
  const [seen, setSeen] = useState<chat.Message>();
  const noteSeen = (message: chat.Message) =>
    setSeen((current) => (!current || message.seq > current.seq ? message : current));
  const readSeq = unread.readSeq;
  const seenId = seen?.id;
  const seenUpTo = seen?.seq;
  useEffect(() => {
    if (!lookedAt || !seenId || seenUpTo === undefined || seenUpTo <= readSeq) return;
    // A moment of scrolling is one request, not one per message passed.
    const timer = setTimeout(
      () => void markRead(queryClient, conversationId, seenId).catch(() => {}),
      150,
    );
    return () => clearTimeout(timer);
  }, [lookedAt, seenId, seenUpTo, readSeq, conversationId, queryClient]);

  // While the reader is at the bottom of a page they look at, messages that arrive are on screen at once:
  // they do not count as unread in the meantime.
  // (Several may be on screen at once, on the deck: each lets go only of its own.)
  const reading = lookedAt && atEnd && !hasNewer && loaded !== undefined;
  useEffect(() => {
    if (!reading) return;
    useLive.getState().startReading(conversationId);
    const read = readsHere(`/chat/${conversationId}`);
    return () => {
      useLive.getState().stopReading(conversationId);
      read();
    };
  }, [reading, conversationId]);

  // ── New messages while scrolled away ──
  const newestSeq = shown.findLast((message) => message.seq > 0n)?.seq;
  // A message that arrived while the first messages were still loading had nowhere to go: fetch it now.
  const missing = loaded !== undefined && !hasNewer && reachedSeq(loaded) < conversation.lastSeq;
  useEffect(() => {
    if (missing) void catchUp(queryClient, conversationId).catch(() => {});
  }, [missing, conversation.lastSeq, conversationId, queryClient]);
  const seenSeq = useRef(newestSeq);
  useEffect(() => {
    if (newestSeq === undefined) return;
    if (atEnd) {
      seenSeq.current = newestSeq;
      setArrived(0);
    } else if (seenSeq.current !== undefined) {
      setArrived(arrivedAfter(shown, seenSeq.current, me.id));
    }
    // Counted when the newest message or the position changes.
  }, [newestSeq, atEnd]);

  // ── Moving around ──
  const jumpTo = (messageId: string) =>
    showMessage(queryClient, conversationId, messageId)
      .then(() => {
        setFocus((current) => ({ id: messageId, nonce: current.nonce + 1 }));
        setPanel((current) =>
          current && window.matchMedia("(min-width: 1180px)").matches ? current : null,
        );
      })
      .catch((error) =>
        toast.error(
          errorReason(error) === "MESSAGE_NOT_FOUND"
            ? t("message.notAvailable")
            : errorMessage(error),
        ),
      );
  // What the address asks for: read with the first window as the conversation opens, jumped to when
  // it is asked for later (a hit in the list beside the open conversation).
  const answered = useRef<Opening>(finding && !left ? undefined : opening);
  useEffect(() => {
    if (!left || !finding) return;
    // Gone meanwhile, it opens as it does for anyone who comes.
    void showMessage(queryClient, conversationId, left.messageId)
      .catch(() => {})
      .finally(() => setFinding(false));
  }, []);
  useEffect(() => {
    if (!opening.settled) return;
    const before = answered.current;
    if (before?.messageId === opening.messageId && before?.askedAt === opening.askedAt) return;
    answered.current = opening;
    if (opening.messageId) void jumpTo(opening.messageId).finally(() => setFinding(false));
  }, [opening.messageId, opening.askedAt, opening.settled]);
  const named = opening.find ? "search" : opening.panel;
  useEffect(() => {
    if (named) setPanel(named);
  }, [named, opening.find, opening.askedAt]);

  // The mark on a message that was jumped to fades by itself, once it is on screen.
  const drawn = loaded !== undefined;
  useEffect(() => {
    if (!focus.id || !drawn) return;
    const timer = setTimeout(() => setFocus((current) => ({ nonce: current.nonce })), 2200);
    return () => clearTimeout(timer);
  }, [focus.id, focus.nonce, drawn]);

  const toLatest = async () => {
    if (hasNewer)
      await showNewest(queryClient, conversationId).catch((error) =>
        toast.error(errorMessage(error)),
      );
    requestAnimationFrame(() => list.current?.scrollToEnd());
  };
  const afterSend = () => {
    if (hasNewer) void toLatest();
    else requestAnimationFrame(() => list.current?.scrollToEnd());
  };

  // ── Message actions that need the screen ──
  const onceViewer = useOnceViewer();
  const openMedia = ({ message, index }: MediaTarget) => {
    const sender = nameOf({ user: who(message.sender) });
    const items = message.attachments.filter(isVisual).map((attachment, position) => ({
      key: `${message.id}:${position}`,
      attachment,
      mine: personId(message.sender) === me.id,
      said: { from: "message" as const, mine: personId(message.sender) === me.id },
      caption: [sender, message.text].filter(Boolean).join(" · "),
    }));
    setMedia({ sealed: message.encrypted ? message : undefined, items, index });
  };

  const mediaViewer = {
    items: media.items,
    index: media.index,
    onIndexChange: (index: number) => setMedia((current) => ({ ...current, index })),
    onClose: () => setMedia((current) => ({ ...current, index: null })),
  };

  const confirmRemove = async () => {
    if (!removing) return;
    try {
      await actions.remove(removing);
    } catch (error) {
      toast.error(errorMessage(error));
      return REFUSED;
    }
  };

  const sayHello = async () => {
    const peer = peerOf(conversation, me.id);
    if (!peer) return;
    try {
      const response = await messageClient().sendHello({ userId: peer.id });
      if (response.message) storeCreated(queryClient, response.message);
      void fetchConversation(queryClient, conversationId).catch(() => {});
    } catch (error) {
      // The two talked before (the history was cleared): a wave as an ordinary message does the same.
      if (errorReason(error) === "HELLO_NOT_FIRST")
        send(queryClient, conversationId, { text: "👋" });
      else toast.error(errorMessage(error));
    }
  };

  const quickReactions = useQuickEmoji() ?? [];
  const context: ConversationContextValue = {
    conversation,
    me,
    who,
    reader,
    capabilities,
    writable,
    closed,
    accepted,
    reply: (message) => setAnswering({ how: "reply", message }),
    edit: (message) => setAnswering({ how: "edit", message }),
    forward: setForwarding,
    report: setReporting,
    remove: setRemoving,
    jumpTo,
    openMedia,
    openOnce: onceViewer.open,
    openingOnce: onceViewer.opening,
    openStamp: setStampId,
    showReactions: reactionsOf.show,
    showReceipts: receiptsOf.show,
    quickReactions,
    pickReaction: setReacting,
    answerPov: setAnsweringPov,
  };

  const rows = buildRows(shown, {
    gone: gone.rows,
    // A message already stored (its event beat the response) is not shown a second time as "sending".
    pending: outgoing
      .filter(
        (item) =>
          !stored.some(
            (message) => message.clientId === item.clientId && personId(message.sender) === me.id,
          ),
      )
      .map((item) => previewMessage(item, viewerIn(conversation, account))),
    unreadAfterSeq: missed?.after,
    myId: me.id,
  });
  const empty = loaded !== undefined && rows.length === 0;
  // One that disappeared or was unsent meanwhile is neither answered nor edited any more.
  const about = stillThere(answering?.message, stored) ? answering : undefined;
  const says = emptyTalk(conversation, closed);
  // A POV is asked of a friend in a direct conversation or of everyone in a group, never in a secret talk
  // or among personas;
  // the server has the last word.
  const canAskPov = !secret && !isAnonymous(conversation) && writable && accepted;
  const requestPov = canAskPov ? () => setAskingPov(true) : undefined;

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0 && writable && !pendingRequest) setDropped(files);
  };

  return (
    <ConversationProvider value={context}>
      <ScreenFrame data-testid="conversation-screen">
        <div
          className="relative flex h-full min-w-0 flex-1 flex-col"
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes("Files")) return;
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => event.currentTarget === event.target && setDragging(false)}
          onDrop={onDrop}
        >
          <div ref={column ? undefined : head} className="shrink-0">
            <ConversationHeader
              onPanel={showPanel}
              onDialog={setDialog}
              onRequestPov={requestPov}
            />
          </div>

          <UnderTalkHead onPanel={showPanel} onJump={jumpTo}>
            {(room) => (
              <div className="relative min-h-0 flex-1">
                <LineMenus
                  holds={(id) =>
                    rows.some(
                      (row) =>
                        row.type === "message" && row.message.id === id && !row.message.deleted,
                    )
                  }
                >
                  {timeline.isPending || finding || behind ? (
                    <PaneSpinner />
                  ) : timeline.isLoadingError ? (
                    <div className="grid h-full place-items-center">
                      <NotRead query={timeline} loading={null} />
                    </div>
                  ) : empty ? (
                    <div
                      className="grid h-full place-items-center"
                      data-testid="empty-conversation"
                    >
                      {group ? (
                        <EmptyState
                          emoji="🎉"
                          title={t("empty.group.title")}
                          body={closed ? closedText(conversation, closed) : t("empty.group.body")}
                        />
                      ) : (
                        <EmptyState
                          emoji="👋"
                          title={
                            closed
                              ? closedText(conversation, closed)
                              : t(says === "waits" ? "empty.direct.waits" : "empty.direct.title", {
                                  name: nameOf({ user: peerOf(conversation, me.id) }),
                                })
                          }
                          body={says === "greets" ? t("empty.direct.body") : undefined}
                          action={
                            says === "greets" && (
                              <Button variant="lime" size="lg" onClick={() => void sayHello()}>
                                {t("hello.wave")}
                              </Button>
                            )
                          }
                        />
                      )}
                    </div>
                  ) : (
                    <MessageList
                      ref={list}
                      room={room}
                      rows={rows}
                      hasOlder={loaded?.hasOlder ?? false}
                      hasNewer={hasNewer}
                      focusId={focus.id}
                      focusNonce={focus.nonce}
                      left={left}
                      onPlace={keep}
                      onNearStart={() =>
                        void loadOlder(queryClient, conversationId).catch(() => {})
                      }
                      onNearEnd={() => void loadNewer(queryClient, conversationId).catch(() => {})}
                      onAtEndChange={setAtEnd}
                      onSeen={noteSeen}
                      onNear={(keys) => setGone((held) => goneRowsNear(held, keys))}
                      onOpenLocation={setPlace}
                      onSummarize={summary.ask}
                    />
                  )}
                </LineMenus>
                {!pendingRequest && <AiLeftOutBanner conversation={conversation} room={room} />}
                <TypingPill />
                {!atEnd && !empty && (
                  <JumpToLatest count={arrived} onClick={() => void toLatest()} />
                )}
              </div>
            )}
          </UnderTalkHead>

          {summary.sheet}
          {pendingRequest ? (
            <RequestBar onGone={toList} />
          ) : (
            <>
              <BotOffBanner
                peer={isGroup(conversation) ? undefined : peerOf(conversation, me.id)}
              />
              {/* Which buttons stand beside the box is the server's to say; one that does not answer is not waited for. */}
              <div
                className={cn(
                  "contents",
                  capabilitiesRead.isLoading && capabilitiesRead.failureCount === 0 && "invisible",
                )}
              >
                <Composer
                  replyTo={about?.how === "reply" ? about.message : undefined}
                  onCancelReply={() => setAnswering(undefined)}
                  editing={about?.how === "edit" ? about.message : undefined}
                  onCancelEdit={() => setAnswering(undefined)}
                  onSent={afterSend}
                  onRequestPov={requestPov}
                  dropped={dropped}
                  onGone={toList}
                />
              </div>
            </>
          )}

          <div
            className={cn(
              "pointer-events-none absolute inset-2 z-30 grid place-items-center rounded-card border-4 border-dashed border-brand bg-brand-soft/80 text-lg font-black text-brand transition-opacity",
              dragging ? "opacity-100" : "opacity-0",
            )}
          >
            {t("composer.dropHere")}
          </div>
        </div>

        {panel && (
          <SidePanel
            title={t(`panel.${panel}`)}
            onClose={() => setPanel(null)}
            named={panel === named}
            body={panelBody}
            foot={panel === "info" && accepted && hasRooms(conversation) && <GroupRoomFoot />}
          >
            {panel === "info" && <InfoPanel onShow={showPanel} onDialog={setDialog} />}
            {panel === "search" && (
              <SearchPanel
                key={`${opening.askedAt}:${opening.find}`}
                find={opening.find}
                onOpen={jumpTo}
              />
            )}
            {panel === "pinned" && <PinnedPanel onOpen={jumpTo} />}
            {panel === "media" && <MediaPanel onOpen={jumpTo} />}
          </SidePanel>
        )}

        {media.sealed ? (
          <SecretViewer message={media.sealed} {...mediaViewer} />
        ) : (
          <MediaViewer {...mediaViewer} />
        )}
        {onceViewer.node}
        <StampSheet stampId={stampId} onClose={() => setStampId(undefined)} />
        <LocationViewDialog location={place} onClose={() => setPlace(null)} />
        <EmojiDialog
          open={reacting !== null}
          onOpenChange={(open) => !open && setReacting(null)}
          title={t("message.react")}
          onPick={(emoji) => {
            if (!reacting) return;
            actions.react(reacting, emoji).catch((error) => toast.error(errorMessage(error)));
          }}
        />
        <ForwardDialog message={forwarding} onClose={() => setForwarding(null)} />
        {reporting && (
          <ReportDialog
            subject={{ type: common.SubjectType.CHAT_MESSAGE, id: reporting.id }}
            open
            onOpenChange={(open) => !open && setReporting(null)}
            label={`${nameOf({ user: who(reporting.sender) })}: ${contentText(reporting, reader, reportedLink)}`}
            evidence={evidence}
          />
        )}
        <ReactionsSheet
          message={reactionsOf.shown}
          place={reactionsOf.place}
          onClose={() => reactionsOf.show(undefined)}
        />
        <ReceiptsSheet
          message={receiptsOf.shown}
          place={receiptsOf.place}
          onClose={() => receiptsOf.show(undefined)}
        />
        <ConfirmDialog
          open={removing !== null}
          onOpenChange={(open) => !open && setRemoving(null)}
          title={t("message.deleteTitle")}
          description={
            removing && personId(removing.sender) !== me.id
              ? t("message.deleteOthersLead")
              : t("message.deleteLead")
          }
          confirmLabel={t("message.delete")}
          danger
          send={confirmRemove}
        />
        {canAskPov && <PovRequestDialog open={askingPov} onOpenChange={setAskingPov} />}
        <PovCamera
          open={answeringPov !== undefined}
          onClose={() => setAnsweringPov(undefined)}
          requestId={answeringPov ?? ""}
          onSent={afterSend}
        />
        <ConversationDialogs
          dialog={dialog}
          myId={me.id}
          onClose={() => setDialog(null)}
          onGone={() => void navigate({ to: "/chat", search: {} })}
        />
        <AssistConsent />
      </ScreenFrame>
    </ConversationProvider>
  );
}
