import { useQueryClient } from "@tanstack/react-query";
import { type chat, toMillis } from "@tokuly/api";
import { isGroup } from "@tokuly/core/chat";
import { Phone, PhoneOff, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { useHangsUnderBar } from "#/lib/under-bar";
import { useTranslation } from "#/lib/use-translation";
import { useConversation } from "../conversations";
import { useTitleOf } from "../people";
import { ring } from "./ringtone";
import { declineCall, joinCall } from "./session";

/** The sheet that rings for an incoming call: who calls, decline, accept. */
export function IncomingCall({ call, myId }: { call: chat.Call; myId: string }) {
  const titleOf = useTitleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const conversation = useConversation(call.conversationId).data;
  const { ref, style } = useHangsUnderBar<HTMLDivElement>();
  const [answered, setAnswered] = useState(false);
  // Should the "stopped ringing" event get lost, the ringing still ends on time.
  const [expired, setExpired] = useState(false);
  const ringUntil = toMillis(call.ringExpiresAt);
  useEffect(() => {
    if (!ringUntil) return;
    const timer = setTimeout(() => setExpired(true), Math.max(0, ringUntil - Date.now()));
    return () => clearTimeout(timer);
  }, [ringUntil]);

  const showing = !answered && !expired;
  useEffect(() => (showing ? ring("incoming") : undefined), [showing]);
  if (!showing) return null;

  const caller = call.startedBy;
  const group = conversation && isGroup(conversation);
  return (
    <div
      role="alertdialog"
      aria-label={t("call.incoming.label", { name: nameOf({ user: caller }) })}
      className="pointer-events-none fixed inset-x-0 z-[80] flex justify-center px-3"
      style={style}
      data-testid="incoming-call"
    >
      {/* Drawn by hand: the card of a call that rings. */}
      <div
        ref={ref}
        className="sticker-lg pointer-events-auto flex w-full max-w-sm animate-slide-up items-center gap-3 rounded-[2rem] bg-surface p-3 text-ink"
      >
        <span className="relative shrink-0">
          <span className="absolute inset-0 animate-pulse-ring rounded-[0.85rem] bg-success" />
          <Avatar user={caller} outlined className="relative" />
        </span>
        <div className="min-w-0 flex-1">
          <UserName
            user={caller}
            link={false}
            className="leading-tight font-black"
            textClassName="line-clamp-2 break-words whitespace-normal"
          />
          <p className="line-clamp-2 text-sm leading-tight font-bold break-words text-ink-soft">
            {group
              ? t(call.video ? "call.incoming.groupVideo" : "call.incoming.groupVoice", {
                  group: titleOf(conversation, myId),
                })
              : t(call.video ? "call.incoming.video" : "call.incoming.voice")}
          </p>
        </div>
        <button
          type="button"
          aria-label={t("call.decline")}
          onClick={() => {
            setAnswered(true);
            void declineCall(call.id);
          }}
          className="pressable sticker-sm grid size-12 shrink-0 place-items-center rounded-full bg-danger text-[#17122b]"
        >
          <PhoneOff className="size-5" />
        </button>
        <button
          type="button"
          aria-label={t("call.accept")}
          onClick={() => {
            void joinCall(queryClient, call, () => setAnswered(true));
          }}
          className="pressable sticker-sm grid size-12 shrink-0 place-items-center rounded-full bg-success text-[#17122b]"
        >
          {call.video ? <Video className="size-5" /> : <Phone className="size-5" />}
        </button>
      </div>
    </div>
  );
}
