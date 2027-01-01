import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { type chat, toMillis } from "@tokuly/api";
import {
  callToJoin,
  isSecret,
  joinedParticipants,
  pinnedQuery,
  povWaiting,
  shownSender,
  TALK_BARS,
  type TalkBar,
} from "@tokuly/core/chat";
import { Camera, Phone, Pin, Video } from "lucide-react";
import type { ReactNode } from "react";
import { UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { UnderHead } from "#/components/under-head";
import { useJoinAsked } from "#/lib/join-asked";
import { useNowUntil } from "#/lib/use-now-until";
import { useTranslation } from "#/lib/use-translation";
import { messageClient } from "./api";
import { joinCall, useActiveCallId } from "./calls/session";
import { useConversationContext } from "./conversation-context";
import type { PanelKind } from "./info-panel";
import { useLive, useLiveCall } from "./live";
import { useNamedLink } from "./named-link";
import { useCountdown } from "./pov";
import { useChatSentences } from "./preview";
import { SecretBanner } from "./secret/banner";
import { playTime } from "./text";

/** A call is running here and the viewer is not in it: who is, and the way in. */
function CallBanner({ call }: { call: chat.Call }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const joined = joinedParticipants(call);
  return (
    <div
      className="flex items-center gap-3 border-b-2 border-line bg-success/15 px-4 py-2"
      data-testid="call-banner"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-success text-[#17122b]">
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
function PovBanner({
  request,
  onOpen,
}: {
  request: chat.PovRequest;
  onOpen(messageId: string): void;
}) {
  const { t } = useTranslation("chat");
  const { me } = useConversationContext();
  const left = useCountdown(toMillis(request.expiresAt));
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
function PinnedBar({ messages, onOpen }: { messages: chat.Message[]; onOpen(): void }) {
  const { contentText } = useChatSentences();
  const { conversation, who, reader } = useConversationContext();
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

/** The bars between the head and the messages, those that are there now, and the messages under them. */
export function UnderTalkHead({
  onPanel,
  onJump,
  children,
}: {
  onPanel(panel: PanelKind): void;
  onJump(messageId: string): void;
  children(room: number): ReactNode;
}) {
  const queryClient = useQueryClient();
  const { conversation, me } = useConversationContext();
  // One that runs says by itself that there are calls here.
  const running = useLiveCall(conversation.activeCallId);
  const call = callToJoin(conversation, running, useActiveCallId());
  useJoinAsked(running?.id ?? "", call !== undefined, () => {
    if (call) void joinCall(queryClient, call);
  });
  const asked = useLive((state) => state.openPov[conversation.id]);
  const now = useNowUntil(asked && toMillis(asked.expiresAt));
  const request = povWaiting(asked, me.id, now);
  // Unread is quiet: the bar is a shortcut to the list of pins, which says it.
  const pinned = useInfiniteQuery(pinnedQuery(messageClient, conversation.id));
  const pins = pinned.data?.pages.flatMap((page) => page.messages) ?? [];
  const bars: Record<TalkBar, ReactNode> = {
    secret: isSecret(conversation) && <SecretBanner />,
    call: call && <CallBanner call={call} />,
    pov: request && <PovBanner request={request} onOpen={onJump} />,
    pinned: pins.length > 0 && <PinnedBar messages={pins} onOpen={() => onPanel("pinned")} />,
  };
  return <UnderHead over={TALK_BARS.map((bar) => bars[bar])}>{children}</UnderHead>;
}
