import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Camera, useCameraDevice } from "react-native-vision-camera";
import { EmptyState } from "#/components/page";
import { PermissionNote, usePermission } from "#/components/permission";
import { DarkStage } from "#/components/stage";
import { useQrCodeOutput } from "#/platform/code-scanner";

/**
 * A screen that reads QR codes with the camera: our explanation before the system asks for it, a
 * phone that cannot read codes, and the camera with the frame to fit one in. What a code means is
 * the caller's; `onCode` is called for every frame that has one, also while the last is being read.
 */
export function QrScanner({
  onCode,
  lead,
  refused,
  reason,
  fallback,
  unsupported,
  testID,
}: {
  onCode(value: string): void;
  lead: string;
  /** Why the last code was not taken, in place of the lead. */
  refused?: string;
  /** What the camera is for, and what works without it. */
  reason: string;
  fallback?: string;
  unsupported: string;
  testID: string;
}) {
  const camera = usePermission("camera");
  const device = useCameraDevice("back");
  const output = useQrCodeOutput(onCode);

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
          reason={reason}
          fallback={fallback}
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
        <EmptyState emoji="📷" title={unsupported} />
      </SafeAreaView>
    );

  return (
    <DarkStage testID={testID} bars="bottom">
      <Camera
        style={{ position: "absolute", inset: 0 }}
        device={device}
        isActive
        outputs={[output]}
        enableNativeTapToFocusGesture
      />
      <SafeAreaView edges={["bottom"]} className="flex-1 items-center justify-center px-6">
        <View
          className="size-64 rounded-3xl border-4 border-white/90"
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        {/* The frame stays where it is, however long the words under it are. */}
        <View className="h-0 w-full items-center overflow-visible">
          <View className="absolute top-6 max-w-full">
            {refused ? (
              <Text
                testID="scan-refused"
                accessibilityRole="alert"
                className="rounded-3xl bg-danger px-4 py-2 text-center text-sm font-black text-white"
              >
                {refused}
              </Text>
            ) : (
              <Text className="rounded-3xl bg-black/50 px-4 py-2 text-center text-sm font-bold text-white">
                {lead}
              </Text>
            )}
          </View>
        </View>
      </SafeAreaView>
    </DarkStage>
  );
}
