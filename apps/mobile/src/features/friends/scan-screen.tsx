import { scannedFriendPath } from "@tokuly/core/friends";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Camera, useCameraDevice } from "react-native-vision-camera";
import { EmptyState } from "#/components/page";
import { PermissionNote, usePermission } from "#/components/permission";
import { DarkStage } from "#/components/stage";
import { SERVER_URL } from "#/lib/config";
import { useQrCodeOutput } from "#/platform/code-scanner";
import { screenFor } from "#/seams/links";

/**
 * Reads a friend's QR code with the camera: an invite or a profile of this server opens its
 * screen in place of the scanner; any other code is refused with a sentence and never opened.
 */
export function ScanFriendScreen() {
  const { t } = useTranslation("mobile");
  const camera = usePermission("camera");
  const device = useCameraDevice("back");
  const [refused, setRefused] = useState(false);
  const opened = useRef(false);
  const output = useQrCodeOutput((value) => {
    // The camera keeps reading while the next screen comes in.
    if (opened.current) return;
    const path = scannedFriendPath(value, SERVER_URL);
    const screen = path && screenFor(path);
    if (!screen) return setRefused(true);
    opened.current = true;
    router.replace(screen as never);
  });

  if (camera.state !== "granted")
    return (
      <SafeAreaView
        edges={["bottom"]}
        className="flex-1 items-center justify-center bg-bg"
        testID="scan-permission"
      >
        <PermissionNote
          kind="camera"
          state={camera.state}
          onAllowed={camera.refresh}
          reason={t("friends.scanReason")}
        />
      </SafeAreaView>
    );

  if (!output || !device)
    return (
      <SafeAreaView
        edges={["bottom"]}
        className="flex-1 justify-center bg-bg"
        testID="scan-unsupported"
      >
        <EmptyState emoji="📷" title={t("friends.scanUnsupported")} />
      </SafeAreaView>
    );

  return (
    <DarkStage testID="scan-friend-screen">
      <Camera
        style={{ position: "absolute", inset: 0 }}
        device={device}
        isActive
        outputs={[output]}
        enableNativeTapToFocusGesture
      />
      <SafeAreaView edges={["bottom"]} className="flex-1 items-center justify-center gap-6 px-6">
        <View
          className="size-64 rounded-3xl border-4 border-white/90"
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        {refused ? (
          <Text
            testID="scan-refused"
            accessibilityRole="alert"
            className="rounded-full bg-danger px-4 py-2 text-center text-sm font-black text-white"
          >
            {t("friends.scanRefused")}
          </Text>
        ) : (
          <Text className="rounded-full bg-black/50 px-4 py-2 text-center text-sm font-bold text-white">
            {t("friends.scanLead")}
          </Text>
        )}
      </SafeAreaView>
    </DarkStage>
  );
}
