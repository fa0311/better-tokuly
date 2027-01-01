import { durationLimit } from "@tokuly/core/errors";
import { clock } from "@tokuly/core/shorts";
import { Camera as CameraIcon, RefreshCw, X, Zap, ZapOff } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import {
  Camera,
  type FlashMode,
  type Recorder,
  useCameraDevice,
  usePhotoOutput,
  useVideoOutput,
} from "react-native-vision-camera";
import { Button } from "#/components/button";
import { PermissionNote, usePermission } from "#/components/permission";
import { SafeAreaView } from "#/components/safe-area";
import { DarkStage } from "#/components/stage";
import { JPEG_QUALITY } from "#/features/media/prepare";
import i18n from "#/lib/i18n";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { requestPermission } from "#/platform/permissions";
import type { LocalMedia } from "./posts";

const FLASH_ORDER: FlashMode[] = ["off", "auto", "on"];

/** The zoom stops offered, relative to the main lens (as a phone's own camera labels them). */
const ZOOM_STOPS = [0.5, 1, 2, 3, 5] as const;

/**
 * The zoom stops a device offers: each label (0.5×, 1×, 2×…) with the device zoom factor it
 * is. A device made of several lenses counts its factors from the widest one, so 1× (the main
 * lens) is its first lens switch; a single lens counts from 1. Stops outside what the device
 * can do are left out, and a device with one stop shows none.
 */
export function zoomStops(device: {
  minZoom?: number;
  maxZoom?: number;
  zoomLensSwitchFactors?: number[];
}): { label: number; factor: number }[] {
  const { minZoom, maxZoom } = device;
  if (minZoom === undefined || maxZoom === undefined) return [];
  const neutral =
    minZoom >= 1 && device.zoomLensSwitchFactors?.length ? device.zoomLensSwitchFactors[0]! : 1;
  const stops = ZOOM_STOPS.map((label) => ({ label, factor: label * neutral })).filter(
    ({ factor }) => factor >= minZoom - 0.001 && factor <= maxZoom + 0.001,
  );
  return stops.length > 1 ? stops : [];
}

/** Asks for the camera (and, to record with sound, the microphone), explaining why first. */
function PermissionCard({
  state,
  photoOnly,
  onAllowed,
  onChooseImage,
  onClose,
}: {
  state: "ask" | "denied" | "unsupported" | "checking";
  photoOnly: boolean;
  onAllowed(): void;
  onChooseImage?: () => void;
  onClose(): void;
}) {
  const { t } = useTranslation("mobile");
  const { t: tm } = useTranslation("media");
  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-bg" testID="camera-permission">
      <PermissionNote
        kind="camera"
        state={state}
        onAllowed={onAllowed}
        reason={tm("camera.explain.body")}
        extra={photoOnly ? undefined : tm("camera.explain.microphone")}
        alternatives={
          <>
            {onChooseImage && (
              <Button center variant="secondary" onPress={onChooseImage}>
                {t("camera.choosePhoto")}
              </Button>
            )}
            <Button center variant="ghost" onPress={onClose}>
              {t("camera.close")}
            </Button>
          </>
        }
      />
    </SafeAreaView>
  );
}

/**
 * The camera for stories and shorts: a tap takes a photo (stories), holding
 * the shutter records (a short: a tap starts and stops), up to the
 * purpose's limit, which is shown before anything is recorded. Front or
 * back, flash, and the permission flow explained first.
 */
export function CameraScreen({
  limitSeconds,
  photos,
  photoOnly = false,
  initialPosition = "back",
  photoOnlyHint,
  onChooseImage,
  onCapture,
  onClose,
}: {
  /** The longest recording the server takes for this purpose. */
  limitSeconds: number;
  /** Whether a tap takes a photo (stories) or only videos are taken (shorts). */
  photos: boolean;
  /** Use the camera for one photo only, without asking for microphone access. */
  photoOnly?: boolean;
  /** Camera used when this screen opens. */
  initialPosition?: "back" | "front";
  /** Caller-provided guidance for the current photo in a one-shot flow. */
  photoOnlyHint?: string;
  /** Optional fallback for photo capture when the camera cannot be used. */
  onChooseImage?(): void;
  onCapture(media: LocalMedia): void;
  onClose(): void;
}) {
  const { t } = useTranslation("mobile");
  const { t: tm } = useTranslation("media");
  const camera = usePermission("camera");
  const microphone = usePermission("microphone");
  const [position, setPosition] = useState<"back" | "front">(initialPosition);
  const [flash, setFlash] = useState<FlashMode>("off");
  const [recording, setRecording] = useState(false);
  /** This camera's light has been on, for a recording. */
  const [lit, setLit] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [captureError, setCaptureError] = useState(false);
  /** The zoom stop chosen; until one is, pinching zooms freely. */
  const [zoom, setZoom] = useState<number | undefined>(undefined);
  const recorder = useRef<Recorder | null>(null);
  // A stop asked for before the recorder is ready (a hold let go at once): it stops when it is.
  const stopAsked = useRef(false);
  const holding = useRef(false);
  const device = useCameraDevice(position);
  const photoOutput = usePhotoOutput({ containerFormat: "jpeg", quality: JPEG_QUALITY });
  const videoOutput = useVideoOutput({
    enableAudio: microphone.state === "granted",
    fileType: "mp4",
  });

  useEffect(() => {
    if (!recording) return;
    const started = Date.now();
    const timer = setInterval(() => setElapsed((Date.now() - started) / 1000), 200);
    return () => clearInterval(timer);
  }, [recording]);

  if (camera.state !== "granted") {
    return (
      <PermissionCard
        state={camera.state}
        photoOnly={Boolean(photoOnly)}
        onAllowed={() =>
          void (async () => {
            // The microphone was named on the same explanation: its prompt follows the camera's.
            if (!photoOnly && microphone.state === "ask") await requestPermission("microphone");
            microphone.refresh();
            camera.refresh();
          })()
        }
        onChooseImage={onChooseImage}
        onClose={onClose}
      />
    );
  }

  const hasFlash = Boolean(device?.hasFlash || device?.hasTorch);
  const stops = device ? zoomStops(device) : [];

  const takePhoto = async () => {
    if (!device) return setCaptureError(true);
    try {
      const photo = await photoOutput.capturePhotoToFile(
        { flashMode: hasFlash ? flash : "off" },
        {},
      );
      setCaptureError(false);
      onCapture({
        uri: photo.filePath.startsWith("file://") ? photo.filePath : `file://${photo.filePath}`,
        kind: "image",
        name: "photo.jpg",
        contentType: "image/jpeg",
      });
    } catch {
      setCaptureError(true);
    }
  };

  const startRecording = async () => {
    if (recording) return;
    stopAsked.current = false;
    setElapsed(0);
    if (flash === "on") setLit(true);
    setRecording(true);
    try {
      const next = await videoOutput.createRecorder({ maxDuration: limitSeconds });
      recorder.current = next;
      await next.startRecording(
        (filePath) => {
          recorder.current = null;
          setRecording(false);
          onCapture({
            uri: filePath.startsWith("file://") ? filePath : `file://${filePath}`,
            kind: "video",
            name: "video.mp4",
            contentType: "video/mp4",
            duration: next.recordedDuration,
          });
        },
        () => {
          recorder.current = null;
          setRecording(false);
        },
      );
      if (stopAsked.current) void next.stopRecording();
    } catch {
      recorder.current = null;
      setRecording(false);
    }
  };

  const stopRecording = () => {
    stopAsked.current = true;
    void recorder.current?.stopRecording();
  };

  // Tap for a photo, hold to record: told apart by the gesture system on the UI thread, so a
  // tap stays a tap however busy JavaScript is, and letting go always ends the recording.
  const holdToRecord = photos && !photoOnly;
  const shutterGesture = Gesture.Exclusive(
    Gesture.LongPress()
      .runOnJS(true)
      .minDuration(250)
      .maxDistance(10_000)
      .onStart(() => {
        holding.current = true;
        void startRecording();
      })
      .onFinalize(() => {
        if (!holding.current) return;
        holding.current = false;
        stopRecording();
      }),
    Gesture.Tap()
      .runOnJS(true)
      .onEnd((_event, success) => {
        if (success) void takePhoto();
      }),
  );

  const limit = durationLimit(i18n, limitSeconds);
  return (
    <DarkStage testID="camera-screen">
      {device && (
        <Camera
          style={{ position: "absolute", inset: 0 }}
          device={device}
          isActive
          outputs={[photoOutput, videoOutput]}
          // Not even "off" is asked of a light nobody turned on: to a camera that is still opening,
          // or has none, that is an error.
          torchMode={
            device.hasTorch && lit ? (recording && flash === "on" ? "on" : "off") : undefined
          }
          zoom={zoom}
          enableNativeZoomGesture
          enableNativeTapToFocusGesture
        />
      )}
      <SafeAreaView className="flex-1 justify-between">
        <View className="flex-row items-center justify-between px-4 pt-2">
          <Pressable
            testID="camera-close"
            accessibilityRole="button"
            accessibilityLabel={t("camera.close")}
            onPress={onClose}
            className="rounded-full bg-black/55 p-2"
          >
            <X color="white" size={26} />
          </Pressable>
          {hasFlash && (
            <Pressable
              testID="camera-flash"
              accessibilityRole="button"
              accessibilityLabel={t(`camera.flash.${flash}`)}
              onPress={() =>
                setFlash(FLASH_ORDER[(FLASH_ORDER.indexOf(flash) + 1) % FLASH_ORDER.length]!)
              }
              className="flex-row items-center gap-1 rounded-full bg-black/55 px-3 py-2"
            >
              {flash === "off" ? (
                <ZapOff color="white" size={20} />
              ) : (
                <Zap color="white" size={20} />
              )}
              <Text className="text-sm font-bold text-white">{t(`camera.flash.${flash}`)}</Text>
            </Pressable>
          )}
        </View>
        <View className="items-center gap-3 px-4 pb-6">
          {!device || captureError ? (
            <View className="items-center gap-3 rounded-card bg-black/55 p-4">
              <Text className="text-center text-sm font-bold text-white">
                {t(captureError ? "camera.captureFailed" : "camera.noDevice")}
              </Text>
              {captureError && device && (
                <Button center variant="secondary" onPress={() => setCaptureError(false)}>
                  {t("camera.tryAgain")}
                </Button>
              )}
              {photos && onChooseImage && (
                <Button center variant="secondary" onPress={onChooseImage}>
                  {t("camera.choosePhoto")}
                </Button>
              )}
            </View>
          ) : (
            <>
              <Text
                testID="camera-limit"
                className="rounded-full bg-black/55 px-3 py-1 text-sm font-black text-white"
              >
                {recording
                  ? t("camera.recording", { time: clock(elapsed), limit: clock(limitSeconds) })
                  : t(
                      photoOnly
                        ? (photoOnlyHint ?? "camera.hintPhotoOnly")
                        : photos
                          ? "camera.hintStory"
                          : "camera.hintShort",
                      { limit },
                    )}
              </Text>
              {stops.length > 0 && (
                <View
                  className="flex-row gap-1 rounded-full bg-black/55 p-1"
                  accessibilityRole="radiogroup"
                  accessibilityLabel={tm("camera.zoom")}
                >
                  {stops.map(({ label, factor }) => {
                    const chosen = zoom === undefined ? label === 1 : zoom === factor;
                    return (
                      <Pressable
                        key={label}
                        testID={`camera-zoom-${label}`}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: chosen }}
                        accessibilityLabel={tm("camera.zoomLevel", { zoom: label })}
                        onPress={() => setZoom(factor)}
                        className={`min-w-11 items-center justify-center rounded-full px-2 py-2 ${chosen ? "bg-white/90" : ""}`}
                      >
                        <Text
                          className={`text-sm font-black ${chosen ? "text-black" : "text-white"}`}
                        >
                          {`${label}×`}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
              <View className="w-full flex-row items-center justify-around">
                <View style={{ width: 48 }} />
                {holdToRecord ? (
                  <GestureDetector gesture={shutterGesture}>
                    <View
                      testID="camera-shutter"
                      accessible
                      accessibilityRole="button"
                      accessibilityLabel={t(recording ? "camera.stop" : "camera.shoot")}
                      // A screen reader's double tap is the tap; its own action records or stops.
                      accessibilityActions={[
                        { name: "activate" },
                        { name: "record", label: t(recording ? "camera.stop" : "camera.record") },
                      ]}
                      onAccessibilityAction={({ nativeEvent }) => {
                        if (nativeEvent.actionName === "record") {
                          if (recording) stopRecording();
                          else void startRecording();
                        } else if (recording) stopRecording();
                        else void takePhoto();
                      }}
                      className={`items-center justify-center rounded-full border-4 border-white ${recording ? "bg-live" : "bg-white/30"}`}
                      style={{ width: 84, height: 84 }}
                    >
                      <CameraIcon color={recording ? INK_ON_BRIGHT : "white"} size={30} />
                    </View>
                  </GestureDetector>
                ) : (
                  <Pressable
                    testID="camera-shutter"
                    accessibilityRole="button"
                    accessibilityLabel={t(
                      recording ? "camera.stop" : photos ? "camera.shoot" : "camera.record",
                    )}
                    onPress={() => {
                      if (photos) void takePhoto();
                      else if (recording) stopRecording();
                      else void startRecording();
                    }}
                    className={`items-center justify-center rounded-full border-4 border-white ${recording ? "bg-live" : "bg-white/30"}`}
                    style={{ width: 84, height: 84 }}
                  >
                    <CameraIcon color={recording ? INK_ON_BRIGHT : "white"} size={30} />
                  </Pressable>
                )}
                {photoOnly ? (
                  <View style={{ width: 48 }} />
                ) : (
                  <Pressable
                    testID="camera-flip"
                    accessibilityRole="button"
                    accessibilityLabel={t("camera.flip")}
                    disabled={recording}
                    onPress={() => {
                      setPosition(position === "back" ? "front" : "back");
                      setZoom(undefined);
                      setLit(false);
                    }}
                    className="rounded-full bg-black/55 p-3"
                  >
                    <RefreshCw color="white" size={24} />
                  </Pressable>
                )}
              </View>
            </>
          )}
        </View>
      </SafeAreaView>
    </DarkStage>
  );
}
