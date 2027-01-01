import { chat } from "@tokuly/api";
import { roomOfCall } from "@tokuly/core/actions";
import { type CallTile, callLine, callTiles, mainTile } from "@tokuly/core/chat";
import type { Track } from "livekit-client";
import { Grid2x2, Minimize2, RectangleHorizontal } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useNameOf } from "#/components/identity";
import { PermissionHost } from "#/components/permission-host";
import { Sheet } from "#/components/ui/sheet";
import { useRoomOnMap, useSlotMenu } from "#/features/engagement";
import { useCamera, voice } from "#/features/voice";
import { VoiceBar } from "#/features/voice/bar";
import { SmallPlayer } from "#/features/voice/small-player";
import { VoiceTile } from "#/features/voice/tile";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useConversation } from "../conversations";
import { useLiveCall } from "../live";
import { useTitleOf } from "../people";
import { playTime } from "../text";
import { ring } from "./ringtone";
import type { ActiveCall } from "./session";

type Tile = CallTile<Track>;

function VideoView({
  track,
  mirrored,
  contain,
}: {
  track: Track;
  mirrored?: boolean;
  contain?: boolean;
}) {
  const element = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = element.current;
    if (!video) return;
    track.attach(video);
    return () => {
      track.detach(video);
    };
  }, [track]);
  return (
    <video
      ref={element}
      autoPlay
      playsInline
      muted
      data-mirrored={mirrored || undefined}
      className={cn(
        // Out of the flow: a picture taller than its tile must not make the tile's row taller.
        "absolute inset-0 size-full",
        contain ? "object-contain" : "object-cover",
        mirrored && "-scale-x-100",
      )}
    />
  );
}

function TileView({
  tile,
  face,
  className,
}: {
  tile: Tile;
  face?: "md" | "xl";
  className?: string;
}) {
  const { t } = useTranslation("chat");
  const { user, local, screen, waiting, video } = tile;
  return (
    <VoiceTile
      user={user}
      name={screen ? t("call.screenOf", { name: tile.name }) : user ? undefined : tile.name}
      you={local}
      speaking={tile.speaking}
      mic={waiting || screen ? undefined : tile.micOn ? "on" : "off"}
      waiting={waiting}
      note={waiting ? t("call.ringing") : undefined}
      picture={video && <VideoView track={video} mirrored={tile.mirrored} contain={screen} />}
      face={face}
      className={className}
      data-testid="call-tile"
    />
  );
}

/** Seconds since `sinceMs`, ticking; 0 while unset. */
function useElapsed(sinceMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!sinceMs) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [sinceMs]);
  return sinceMs ? Math.max(0, (now - sinceMs) / 1000) : 0;
}

/** To the friends in the call on the map, which goes on in the small player. In its place in every call. */
function CallOnMap({
  call,
  direct,
  myId,
}: {
  call: chat.Call | undefined;
  direct: boolean;
  myId: string;
}) {
  const { room, people } = roomOfCall(call, direct, myId);
  const slots = useRoomOnMap(room, people);
  const [entry] = useSlotMenu(slots, {});
  if (!entry) return null;
  return (
    <button
      type="button"
      onClick={() => {
        if (!entry.refused) voice.setMinimized(true);
        entry.onSelect?.();
      }}
      aria-label={entry.label}
      title={entry.label}
      aria-disabled={Boolean(entry.refused)}
      aria-description={entry.refused}
      data-testid="call-on-map"
      className={cn(
        "grid size-10 place-items-center rounded-full bg-white/15 [&>svg]:size-5",
        entry.refused && "opacity-55",
      )}
    >
      {entry.icon}
    </button>
  );
}

/** The call this browser is in: full screen, or the small player while the app is used. */
export function CallScreen({
  active,
  incoming,
}: {
  active: ActiveCall;
  /** Another call that rings meanwhile. */
  incoming: ReactNode;
}) {
  // The LiveKit room changes in place (participants, tracks, who speaks) and `active.revision` says when.
  // The compiler would cache what was read from it, so this component is rendered without memoization.
  "use no memo";
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const me = useMe()?.user;
  const call = useLiveCall(active.id);
  const conversation = useConversation(active.call.conversationId).data;
  const camera = useCamera();
  const [view, setView] = useState<"speaker" | "grid">("speaker");
  const screen = useRef<HTMLDivElement>(null);
  const nameOf = useNameOf();
  const line = callLine({ ...active, ...active.call }, call);
  const elapsed = useElapsed(line.kind === "talking" ? line.since : 0);
  const waitingForAnswer = active.call.startedByMe && call?.state !== chat.CallState.ACTIVE;

  // The caller hears a soft tone until somebody answers.
  useEffect(() => (waitingForAnswer ? ring("outgoing") : undefined), [waitingForAnswer]);

  if (!me) return null;
  const connected = active.phase === "connected" || active.phase === "reconnecting";
  const tiles: Tile[] = callTiles<Track>({
    room: (connected && voice.connection()) || undefined,
    call,
    me,
    frontCamera: camera.front,
    nameOf: (user) => nameOf({ user }),
  });
  const title = conversation ? titleOf(conversation, me.id) : "";
  const status = line.kind === "talking" ? playTime(elapsed) : t(`call.status.${line.kind}`);

  if (active.minimized) {
    return (
      <SmallPlayer
        active={active}
        title={title}
        line={status}
        lively={tiles.some((tile) => tile.speaking)}
        opener={(inside, look) => (
          <button type="button" onClick={() => voice.setMinimized(false)} {...look}>
            {inside}
          </button>
        )}
      />
    );
  }

  // Speaker view: one big tile (a shared screen, else whoever talks, else the other person) and the rest in a strip.
  const main = mainTile(tiles)!;
  const strip = tiles.filter((tile) => tile !== main);
  const grid = view === "grid" && tiles.length > 2;

  return (
    // A full-screen sheet: the focus stays in the call, and closing it (Escape, back, dragging it
    // down) makes it small again (the call goes on in the small player).
    <Sheet
      open
      onOpenChange={(open) => !open && voice.setMinimized(true)}
      fullScreen
      title={t("call.title", { name: title })}
      viewportClassName="z-[60]"
      popupRef={screen}
      className="bg-[#17122b] bg-[radial-gradient(120%_80%_at_50%_0%,color-mix(in_srgb,var(--brand)_55%,transparent),transparent)]"
      data-testid="call-screen"
    >
      <PermissionHost over={{ layer: "z-[70]", element: screen }} />
      {/* Drawn by hand: the bar over a call. */}
      <header className="flex shrink-0 items-center gap-3 px-4 pt-safe pb-2">
        <button
          type="button"
          onClick={() => voice.setMinimized(true)}
          aria-label={t("call.minimize")}
          title={t("call.minimize")}
          className="grid size-10 place-items-center rounded-full bg-white/15"
        >
          <Minimize2 className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-black">{title}</p>
          <p className="text-sm font-bold text-white/75 tabular-nums" data-testid="call-status">
            {status}
          </p>
        </div>
        {tiles.length > 2 && (
          <button
            type="button"
            onClick={() => setView(grid ? "speaker" : "grid")}
            aria-label={grid ? t("call.speakerView") : t("call.gridView")}
            title={grid ? t("call.speakerView") : t("call.gridView")}
            className="grid size-10 place-items-center rounded-full bg-white/15"
          >
            {grid ? <RectangleHorizontal className="size-5" /> : <Grid2x2 className="size-5" />}
          </button>
        )}
        <CallOnMap
          call={call}
          direct={conversation?.kind === chat.ConversationKind.DIRECT}
          myId={me.id}
        />
      </header>

      <div className="relative min-h-0 flex-1 p-3">
        {grid ? (
          <div
            className={cn(
              "grid size-full auto-rows-fr gap-2",
              tiles.length <= 4 ? "grid-cols-2" : "grid-cols-2 md:grid-cols-3",
            )}
          >
            {tiles.map((tile) => (
              <TileView key={tile.key} tile={tile} face="xl" />
            ))}
          </div>
        ) : (
          <>
            <TileView tile={main} face="xl" className="size-full" />
            {strip.length > 0 && (
              <div className="scrollbar-none absolute right-5 bottom-5 flex max-w-[calc(100%-2.5rem)] gap-2 overflow-x-auto">
                {strip.map((tile) => (
                  <TileView
                    key={tile.key}
                    tile={tile}
                    face="md"
                    className="h-36 w-24 shrink-0 rounded-2xl border-2 border-white/30 md:h-40 md:w-28"
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <VoiceBar active={active} layer="z-[70]" />
      {incoming}
    </Sheet>
  );
}
