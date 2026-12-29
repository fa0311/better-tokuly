import { Link, useLocation } from "@tanstack/react-router";
import { smallLine, type VoiceSession } from "@tokuly/core/voice";
import { type ReactNode, Suspense, useEffect } from "react";
import { onDemand } from "#/components/on-demand";
import { useVoice, useVoices } from "#/features/voice";
import { useTranslation } from "#/lib/use-translation";

const SmallPlayer = onDemand(() =>
  import("#/features/voice/small-player").then((module) => module.SmallPlayer),
);

/** The page of a venue: where the full view of what is playing lives. */
function pathOf(venue: Pick<VoiceSession, "kind" | "id">): string {
  return venue.kind === "space" ? `/spaces/${venue.id}` : `/spaces/hangouts/${venue.id}`;
}

/**
 * The small player of a room or a hangout. On the venue's own page the page itself is the player. A
 * call is made small by its own screen.
 */
export function MiniPlayer() {
  const active = useVoice((state) => state.active);
  const pathname = useLocation({ select: (location) => location.pathname });
  const inside = active !== null;
  // Fetched on the way in: it is there the moment the room's page is left.
  useEffect(() => {
    if (inside) void SmallPlayer.preload();
  }, [inside]);
  if (!active || active.kind === "call" || pathname.replace(/\/+$/, "") === pathOf(active))
    return null;
  return (
    <Suspense fallback={null}>
      <Player active={active} />
    </Suspense>
  );
}

function Player({ active }: { active: VoiceSession }) {
  const { t } = useTranslation("voice");
  const talking = useVoices(active.kind, active.id).speaking.size > 0;
  const opener = (inside: ReactNode, look: { className: string; "aria-label": string }) =>
    active.kind === "space" ? (
      <Link to="/spaces/$spaceId" params={{ spaceId: active.id }} {...look}>
        {inside}
      </Link>
    ) : (
      <Link to="/spaces/hangouts/$hangoutId" params={{ hangoutId: active.id }} {...look}>
        {inside}
      </Link>
    );
  return (
    <SmallPlayer
      active={active}
      title={active.title}
      line={t(`small.${smallLine(active, talking)}`)}
      lively={talking}
      opener={opener}
    />
  );
}
