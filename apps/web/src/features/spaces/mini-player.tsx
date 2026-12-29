import { Link, useLocation } from "@tanstack/react-router";
import { venuePath } from "@tokuly/core/spaces";
import { smallLine, type VoiceSession } from "@tokuly/core/voice";
import { type ReactNode, Suspense, useEffect } from "react";
import { onDemand } from "#/components/on-demand";
import { groupPage } from "#/features/chat/opening";
import { useVoice, useVoices } from "#/features/voice";
import { useTranslation } from "#/lib/use-translation";
import { useVenueShown } from "#/stores/shell";

const SmallPlayer = onDemand(() =>
  import("#/features/voice/small-player").then((module) => module.SmallPlayer),
);

/**
 * The small player of a room or a hangout. Where the room's own bar is on screen, that is the player. A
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
  const shown = useVenueShown(active?.kind === "hangout" ? active.id : undefined);
  if (
    !active ||
    active.kind === "call" ||
    shown ||
    pathname.replace(/\/+$/, "") === venuePath(active)
  )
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
      <Link {...groupPage(active.id)} {...look}>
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
