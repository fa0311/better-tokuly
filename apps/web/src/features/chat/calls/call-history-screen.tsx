import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { chat, toMillis } from "@tokuly/api";
import { missedBy } from "@tokuly/core/chat";
import { Phone, PhoneIncoming, PhoneMissed, PhoneOutgoing, Video } from "lucide-react";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, PageBody, PageHeader, Skeleton } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { callClient, chatKeys } from "../api";
import { readConversation } from "../conversations";
import { useTitleOf } from "../people";
import { dateTime, playTime } from "../text";
import { CallAgain } from "./call-again";
import { joinCall } from "./session";

type Filter = "all" | "missed";

/** The viewer's calls across all conversations, newest first; "missed" narrows it to the ones they did not answer. */
export function CallHistoryScreen() {
  const { t } = useTranslation("chat");
  const myId = useMe()?.user?.id ?? "";
  const [filter, setFilter] = useState<Filter>("all");
  const missedOnly = filter === "missed";
  const calls = useInfiniteQuery({
    queryKey: chatKeys.calls(missedOnly),
    queryFn: ({ pageParam }) =>
      callClient().listCalls({ missedOnly, page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const rows = calls.data?.pages.flatMap((page) => page.calls) ?? [];

  return (
    <Scroller view={filter}>
      {/* On wide screens the list it leads back to is beside it. */}
      <PageHeader title={t("calls.history")} beside />
      <PageBody>
        <Tabs<Filter>
          className="mb-3"
          value={filter}
          onChange={setFilter}
          items={[
            { value: "all", label: t("calls.all") },
            { value: "missed", label: t("calls.missed") },
          ]}
        />
        {notRead(calls) ? (
          <NotRead
            query={calls}
            loading={
              <div className="flex flex-col gap-2">
                {[0, 1, 2].map((index) => (
                  <Skeleton key={index} className="h-16" />
                ))}
              </div>
            }
          />
        ) : rows.length === 0 ? (
          missedOnly ? (
            <EmptyState emoji="🙌" title={t("calls.emptyMissed")} />
          ) : (
            <Nothing of="calls" />
          )
        ) : (
          <ul className="flex flex-col">
            {rows.map((call) => (
              <li key={call.id}>
                <CallRow call={call} myId={myId} />
              </li>
            ))}
          </ul>
        )}
        <LoadMore query={calls} />
      </PageBody>
    </Scroller>
  );
}

function CallRow({ call, myId }: { call: chat.Call; myId: string }) {
  const titleOf = useTitleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const outgoing = call.startedBy?.id === myId;
  const missed = missedBy(call, myId);
  const live = call.state !== chat.CallState.ENDED;
  const conversation = readConversation(queryClient, call.conversationId);
  // A group call is known by its group; a direct one by the other person.
  const others = call.participants.flatMap((participant) =>
    participant.user && participant.user.id !== myId ? [participant.user] : [],
  );
  const face = outgoing ? others[0] : call.startedBy;
  const name = conversation
    ? titleOf(conversation, myId)
    : others.length > 1
      ? others.map((user) => nameOf({ user })).join(t("people.separator"))
      : nameOf({ user: face });
  const Icon = missed ? PhoneMissed : outgoing ? PhoneOutgoing : PhoneIncoming;
  const outcome = live
    ? t("calls.live")
    : missed
      ? t("call.summary.missed")
      : call.durationSeconds > 0
        ? playTime(call.durationSeconds)
        : outgoing
          ? t(
              call.endReason === chat.CallEndReason.DECLINED
                ? "call.summary.declinedByThem"
                : call.endReason === chat.CallEndReason.CANCELLED
                  ? "call.summary.cancelled"
                  : "call.summary.noAnswer",
            )
          : t("call.summary.declined");

  return (
    <div
      className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-surface-2"
      data-testid="call-row"
    >
      <Link
        to="/chat/$conversationId"
        params={{ conversationId: call.conversationId }}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <Avatar user={face} outlined />
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate font-black", missed && "text-danger")}>{name}</span>
          <span className="flex items-center gap-1.5 text-sm text-ink-soft">
            <Icon className={cn("size-4 shrink-0", missed && "text-danger")} />
            {call.video && <Video className="size-4 shrink-0" />}
            <span className="truncate">
              {outcome} · {dateTime(toMillis(call.startedAt))}
            </span>
          </span>
        </span>
      </Link>
      {live ? (
        <Button size="sm" variant="lime" onClick={() => void joinCall(queryClient, call)}>
          {t("call.join")}
        </Button>
      ) : (
        <CallAgain
          conversationId={call.conversationId}
          video={call.video}
          calls={call.canCallAgain}
          size="icon-sm"
          label={t("call.callBack", { name })}
        >
          {call.video ? <Video className="size-5" /> : <Phone className="size-5" />}
        </CallAgain>
      )}
    </div>
  );
}
