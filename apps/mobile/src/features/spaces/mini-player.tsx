import { smallLine, type VoiceSession } from "@tokuly/core/voice";
import { router, usePathname } from "expo-router";
import { useTranslation } from "react-i18next";
import { useVoice, useVoices } from "#/features/voice/session";
import { SmallPlayer } from "#/features/voice/small-player";

/** The screen of a venue: where the full view of what is playing lives. */
function pathOf(venue: Pick<VoiceSession, "kind" | "id">): string {
  return venue.kind === "space" ? `/spaces/${venue.id}` : `/spaces/hangouts/${venue.id}`;
}

/**
 * The small player of a room or a hangout. The venue's own screen is the full player, so it is not
 * shown there. A call is made small by its own screen.
 */
export function MiniPlayer() {
  const active = useVoice((state) => state.active);
  const pathname = usePathname();
  if (!active || active.kind === "call" || pathname.replace(/\/+$/, "") === pathOf(active))
    return null;
  return <Player active={active} />;
}

function Player({ active }: { active: VoiceSession }) {
  const { t } = useTranslation("voice");
  const talking = useVoices(active.kind, active.id).speaking.size > 0;
  return (
    <SmallPlayer
      active={active}
      title={active.title}
      line={t(`small.${smallLine(active, talking)}`)}
      onOpen={() => router.push(pathOf(active) as never)}
    />
  );
}
