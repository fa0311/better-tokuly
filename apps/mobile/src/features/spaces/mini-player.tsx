import { venuePath } from "@tokuly/core/spaces";
import { smallLine, type VoiceSession } from "@tokuly/core/voice";
import { usePathname } from "expo-router";
import { useTranslation } from "react-i18next";
import { openHref } from "#/features/navigation/tabs-under";
import { useVoice, useVoices } from "#/features/voice/session";
import { SmallPlayer } from "#/features/voice/small-player";

/**
 * The small player of a room or a hangout. The venue's own screen is the full player, so it is not
 * shown there. A call is made small by its own screen.
 */
export function MiniPlayer() {
  const active = useVoice((state) => state.active);
  const pathname = usePathname();
  if (!active || active.kind === "call" || pathname.replace(/\/+$/, "") === venuePath(active))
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
      onOpen={() => openHref(venuePath(active))}
    />
  );
}
