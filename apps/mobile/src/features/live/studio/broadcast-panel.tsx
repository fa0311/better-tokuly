import { RTCView } from "@livekit/react-native-webrtc";
import { Camera, Mic, MicOff, Radio, RefreshCw, Square, VideoOff } from "lucide-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { PermissionNote, usePermission } from "#/components/permission";
import { currentAccount } from "#/features/session/account";
import { useTheme } from "#/lib/theme";
import { openPermissionSettings } from "#/platform/permissions";
import {
  flipCamera,
  openBroadcast,
  setMuted,
  startPublishing,
  stopPublishing,
  useBroadcast,
} from "./broadcast";

/**
 * Going live from the phone, as the web's browser publisher does: the camera
 * and microphone open as the panel does, the person checks the picture, and
 * "映像を送る" sends it to the stream (WHIP). The capture belongs to the
 * account that opened the panel; leaving the screen is the owner's to handle
 * (`closeBroadcast`), so switching panes keeps the camera.
 */
export function BroadcastPanel({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const { phase, media, front, muted, problem, lost } = useBroadcast();
  // Nothing opens by itself: our explanation first, the system's prompt from its button.
  const camera = usePermission("camera");
  const microphone = usePermission("microphone");
  const missing =
    camera.state !== "granted" ? camera : microphone.state !== "granted" ? microphone : null;
  const allowed = missing === null;

  useEffect(() => {
    if (!allowed) return;
    const account = currentAccount();
    if (account) void openBroadcast(account, streamId);
  }, [streamId, allowed]);

  if (missing) {
    const kind = missing === camera ? "camera" : "microphone";
    return (
      <View testID="broadcast-panel" className="rounded-card bg-surface">
        <PermissionNote
          kind={kind}
          state={missing.state === "granted" ? "checking" : missing.state}
          reason={kind === "camera" ? t("publish.cameraWhy") : undefined}
          onAllowed={missing.refresh}
        />
      </View>
    );
  }

  const send = () => {
    const account = currentAccount();
    if (account) void startPublishing(account);
  };
  const sending = phase === "publishing";
  const busy = phase === "connecting";

  return (
    <View testID="broadcast-panel" className="gap-3">
      <View className="aspect-[9/16] max-h-96 w-full items-center justify-center self-center overflow-hidden rounded-card bg-black">
        {media ? (
          <RTCView
            streamURL={media.toURL()}
            objectFit="cover"
            mirror={front}
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <View className="items-center gap-2 px-6">
            <VideoOff size={32} color="#ffffff" />
            <Text testID="broadcast-problem" className="text-center text-sm font-bold text-white">
              {t(
                problem === ""
                  ? "publish.opening"
                  : problem === "denied"
                    ? "publish.deniedPhone"
                    : `publish.${problem}`,
              )}
            </Text>
            {problem === "denied" && (
              <Button size="sm" variant="secondary" onPress={() => void openPermissionSettings()}>
                {t("publish.openSettings")}
              </Button>
            )}
          </View>
        )}
        {sending && (
          <View
            testID="broadcast-sending"
            className="absolute top-2 left-2 h-6 flex-row items-center gap-1 rounded-md bg-live px-1.5"
          >
            <Radio size={14} color="#ffffff" />
            <Text className="text-[11px] font-black text-white">{t("publish.sending")}</Text>
          </View>
        )}
      </View>
      {/* One under the other, as wide as the panel: each keeps its place in every state and language. */}
      {sending ? (
        <Button
          testID="broadcast-stop"
          block
          variant="danger"
          icon={<Square size={16} color="#ffffff" fill="#ffffff" />}
          onPress={stopPublishing}
        >
          {t("publish.stop")}
        </Button>
      ) : (
        <Button
          testID="broadcast-start"
          block
          loading={busy}
          disabled={phase !== "ready"}
          icon={<Camera size={16} color={colors["on-brand"]} />}
          onPress={send}
        >
          {t("publish.start")}
        </Button>
      )}
      <Button
        testID="broadcast-mute"
        block
        variant="secondary"
        disabled={!media}
        icon={
          muted ? <MicOff size={16} color={colors.ink} /> : <Mic size={16} color={colors.ink} />
        }
        onPress={() => setMuted(!muted)}
      >
        {t(muted ? "publish.unmuteMic" : "publish.muteMic")}
      </Button>
      <Button
        testID="broadcast-flip"
        block
        variant="secondary"
        disabled={!media}
        icon={<RefreshCw size={16} color={colors.ink} />}
        onPress={flipCamera}
      >
        {t("publish.flip")}
      </Button>
      {/* What went wrong takes the hint's line, which has room for either. */}
      <View className="min-h-12">
        {lost !== "" ? (
          <Text
            testID="broadcast-lost"
            accessibilityRole="alert"
            className="text-sm font-bold text-danger"
          >
            {t(`publish.${lost}`)}
          </Text>
        ) : (
          <Text className="text-xs leading-relaxed text-ink-faint">
            {t("publish.keepOpenPhone")}
          </Text>
        )}
      </View>
    </View>
  );
}
