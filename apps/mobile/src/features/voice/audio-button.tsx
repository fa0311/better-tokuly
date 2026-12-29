import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import type { AudioRoute } from "#/platform/audio-route";
import { otherRoute, startRoute, useAudioRoute } from "./audio-route";
import { AudioRouteIcon, AudioRouteSheet } from "./audio-route-sheet";
import { useVoice } from "./session";

/** What the button is made of; each room draws it as its other buttons. */
export interface AudioControl {
  label: string;
  disabled: boolean;
  onPress(): void;
  icon(size: number, color: string): ReactNode;
}

/**
 * Where the sound comes out, in every voice room: the button says it and changes it. With the
 * loudspeaker and the earpiece alone a tap goes to the other one; with headphones it lists them.
 */
export function AudioButton({ children }: { children(control: AudioControl): ReactNode }) {
  const { t } = useTranslation("mobile");
  const connected = useVoice(({ active }) => active !== null && active.phase !== "connecting");
  const video = useVoice(({ active }) => active?.kind !== "call" || Boolean(active.call?.video));
  const { outputs, choose } = useAudioRoute(connected);
  // The list of outputs, while it is open: the ones it opened with.
  const [listed, setListed] = useState<AudioRoute[] | null>(null);
  const route = outputs ? outputs.inUse : startRoute(video);
  const press = () => {
    if (!outputs) return;
    const other = otherRoute(outputs);
    if (other) void choose(other);
    else setListed(outputs.routes);
  };
  return (
    <>
      {children({
        label: route
          ? t("voice.audio.now", { route: t(`voice.audio.${route}`) })
          : t("voice.audio.title"),
        disabled: !outputs || outputs.routes.length < 2,
        onPress: press,
        icon: (size, color) => <AudioRouteIcon route={route} size={size} color={color} />,
      })}
      {listed && outputs && (
        <AudioRouteSheet
          opened={listed}
          outputs={outputs}
          onChoose={(chosen) => void choose(chosen)}
          onClose={() => setListed(null)}
        />
      )}
    </>
  );
}
