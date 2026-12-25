import { useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { useEffect } from "react";
import { useChannelStreams, useStream } from "../streams/queries";
import { useChatWindow } from "./chat-window";
import { keepDashboardOpen, useStudioRoom } from "./room";

/**
 * Keeps the rooms of the stream looked at, of the one whose chat has a window and of everything
 * the streamer has on air, whatever view is shown: a raid is told also while they look at
 * something else.
 */
export function Rooms({ channelIds, streamId }: { channelIds: string[]; streamId: string }) {
  const { streamId: inWindow } = useChatWindow();
  const open = [...new Set([streamId, inWindow])].filter(Boolean);
  return (
    <>
      {open.map((id) => (
        <Room key={id} streamId={id} shown />
      ))}
      {channelIds.map((channelId) => (
        <OnAir key={channelId} channelId={channelId} except={open} />
      ))}
    </>
  );
}

function OnAir({ channelId, except }: { channelId: string; except: string[] }) {
  const { data } = useChannelStreams(channelId);
  const onAir = (data?.pages ?? [])
    .flatMap((page) => page.streams)
    .filter((stream) => stream.status === live.StreamStatus.LIVE && !except.includes(stream.id));
  return onAir.map((stream) => <Room key={stream.id} streamId={stream.id} />);
}

/** `shown`: the streamer has it before them, not only on air behind another view. */
function Room({ streamId, shown = false }: { streamId: string; shown?: boolean }) {
  const { data: stream } = useStream(streamId);
  if (!stream?.viewer?.isOwner) return null;
  return (
    <>
      <Followed stream={stream} />
      {shown && <Dashboard stream={stream} />}
    </>
  );
}

function Dashboard({ stream }: { stream: live.Stream }) {
  const queryClient = useQueryClient();
  const { summary, reportIntervalSeconds } = stream;
  const id = summary?.id;
  const status = summary?.status;
  // Of the stream only these matter: every push makes a new object, and the clock would start over.
  useEffect(
    () => keepDashboardOpen(queryClient, stream),
    [queryClient, id, status, reportIntervalSeconds],
  );
  return null;
}

function Followed({ stream }: { stream: live.Stream }) {
  useStudioRoom(stream);
  return null;
}
