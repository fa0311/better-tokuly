import { Bluetooth, Ear, Headphones, Volume2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { useTheme } from "#/lib/theme";
import type { AudioOutputs, AudioRoute } from "#/platform/audio-route";
import { rowsOf } from "./audio-route";

const ICONS = { speaker: Volume2, earpiece: Ear, headset: Headphones, bluetooth: Bluetooth };

export function AudioRouteIcon({
  route,
  size,
  color,
}: {
  route: AudioRoute | null;
  size: number;
  color: string;
}) {
  const Icon = route ? ICONS[route] : Volume2;
  return <Icon size={size} color={color} />;
}

/** The call's outputs to choose from; one that goes while the list is open stays in it, dimmed. */
export function AudioRouteSheet({
  opened,
  outputs,
  onChoose,
  onClose,
}: {
  opened: AudioRoute[];
  outputs: AudioOutputs;
  onChoose(route: AudioRoute): void;
  onClose(): void;
}) {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  return (
    <ActionSheet
      visible
      title={t("chat.call.audio.title")}
      onClose={onClose}
      actions={rowsOf(opened, outputs.routes).map(({ route, gone }) => ({
        key: `audio-${route}`,
        label: t(`chat.call.audio.${route}`),
        icon: <AudioRouteIcon route={route} size={20} color={colors.ink} />,
        disabled: gone,
        checked: route === outputs.inUse,
        onPress: () => onChoose(route),
      }))}
    />
  );
}
