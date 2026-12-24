import { live } from "@tokuly/api";
import { useChannelStreams, useStream } from "../streams/queries";
import { useChatWindow } from "./chat-window";
import { useStudioRoom } from "./room";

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
        <Room key={id} streamId={id} />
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

function Room({ streamId }: { streamId: string }) {
  const { data: stream } = useStream(streamId);
  return stream?.viewer?.isOwner ? <Followed stream={stream} /> : null;
}

function Followed({ stream }: { stream: live.Stream }) {
  useStudioRoom(stream);
  return null;
}
