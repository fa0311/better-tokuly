import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { RotateCw, Sparkles } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { useModalClose } from "#/components/full-screen-modal";
import { UnsentChoices } from "#/components/sheet-text";
import { DarkStage } from "#/components/stage";
import { JPEG_QUALITY } from "#/features/media/prepare";
import { CutoutEditor } from "./cutout-editor";
import type { LocalMedia } from "./posts";
import { centerCrop } from "./rules";

/**
 * A picture turned by `rotation` degrees and cut to `aspect` (width / height) at its middle;
 * without an aspect, only turned. PNG stays PNG (its transparency), the rest is saved as JPEG.
 */
export async function editPicture(
  picture: LocalMedia,
  { rotation, aspect }: { rotation: number; aspect?: number },
): Promise<LocalMedia> {
  const turned = await ImageManipulator.manipulate(picture.uri).rotate(rotation).renderAsync();
  const edited = aspect
    ? await ImageManipulator.manipulate(turned)
        .crop(centerCrop(turned.width, turned.height, aspect))
        .renderAsync()
    : turned;
  const png = picture.contentType === "image/png";
  const saved = await edited.saveAsync({
    format: png ? SaveFormat.PNG : SaveFormat.JPEG,
    compress: JPEG_QUALITY,
  });
  const base = picture.name.replace(/\.[^.]*$/, "") || "photo";
  return {
    uri: saved.uri,
    kind: "image",
    name: `${base}.${png ? "png" : "jpg"}`,
    contentType: png ? "image/png" : "image/jpeg",
    width: saved.width,
    height: saved.height,
  };
}

/**
 * The editor for a picture, as on the web: turn it, cut it to the surface's frame (or, where the
 * surface has none, to a square if wanted) and, with `cutout`, take its background away, seen as
 * it will be added. そのまま使う adds
 * it untouched (not where the surface has a frame of its own: a profile picture is always cut to
 * it); やめる drops it. `index` / `count` say where it is in what was chosen.
 */
export function PictureEditor({
  picture: original,
  aspect,
  cutout,
  index,
  count,
  onDone,
  onSkip,
  onSkipRest,
}: {
  picture: LocalMedia;
  /** The surface's frame; without one, the person picks 元の比率 or 正方形. */
  aspect?: number;
  /** Offers 背景を消す. */
  cutout: boolean;
  index: number;
  count: number;
  onDone(edited: LocalMedia): void;
  onSkip(): void;
  /** Adds this one and the rest as they are (more than one picture chosen). */
  onSkipRest?(): void;
}) {
  const { t } = useTranslation("media");
  /** What is turned and cut: the picture as it came, or cut out of its background. */
  const [picture, setPicture] = useState(original);
  const [cutting, setCutting] = useState<LocalMedia | null>(null);
  const [rotation, setRotation] = useState(0);
  const [square, setSquare] = useState(false);
  const frame = aspect ?? (square ? 1 : undefined);
  const [preview, setPreview] = useState<{ key: string; media: LocalMedia } | null>(null);
  const [failed, setFailed] = useState(false);
  const key = `${picture.uri}|${rotation}|${frame ?? ""}`;
  const untouched = rotation === 0 && frame === undefined;

  // What is shown is the edit itself: the picture as it will be added.
  useEffect(() => {
    if (untouched) return;
    let current = true;
    editPicture(picture, { rotation, aspect: frame }).then(
      (media) => current && setPreview({ key, media }),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [picture, rotation, frame, key, untouched]);

  const shown = untouched ? picture : preview?.key === key ? preview.media : null;

  const close = useModalClose();
  /** Taken out of its background by hand: closing the editor over it asks first. */
  const made = <UnsentChoices changed={picture !== original} />;
  if (cutting)
    return (
      <DarkStage testID="media-cutout">
        {made}
        <SafeAreaView className="flex-1">
          <CutoutEditor
            picture={cutting}
            frame="picture"
            onBack={() => setCutting(null)}
            backLabel={t("editor.cancel")}
            onDone={(cut) => {
              // It was cut out as it was shown: turned and in its frame already.
              setPicture(cut);
              setRotation(0);
              setSquare(false);
              setCutting(null);
            }}
            doneLabel={t("editor.done")}
          />
        </SafeAreaView>
      </DarkStage>
    );

  return (
    // A black stage: its buttons take the dark theme, whatever the account's.
    <DarkStage testID="media-editor">
      {made}
      <SafeAreaView className="flex-1">
        <View className="flex-row items-center justify-between px-4 py-2">
          <Button variant="ghost" testID="media-editor-cancel" onPress={close}>
            {t("editor.cancel")}
          </Button>
          <Text className="font-black text-white">
            {count > 1 ? t("editor.queue", { index: index + 1, count }) : t("editor.title")}
          </Text>
          <Button
            testID="media-editor-done"
            disabled={!shown}
            onPress={() => shown && onDone(shown)}
          >
            {t("editor.done")}
          </Button>
        </View>
        <View className="flex-1 items-center justify-center p-4">
          {failed ? (
            <Text className="text-center font-bold text-white">{t("editor.exportFailed")}</Text>
          ) : shown ? (
            <Image
              testID="media-editor-preview"
              accessibilityLabel={t("editor.stage")}
              source={{ uri: shown.uri }}
              contentFit="contain"
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <ActivityIndicator color="white" />
          )}
        </View>
        <View className="flex-row flex-wrap items-center justify-center gap-2 px-4 pb-2">
          <Pressable
            testID="media-editor-rotate"
            accessibilityRole="button"
            accessibilityLabel={t("editor.rotate")}
            onPress={() => {
              setFailed(false);
              setRotation((rotation + 90) % 360);
            }}
            className="min-h-11 flex-row items-center gap-2 rounded-full bg-white/15 px-4"
          >
            <RotateCw color="white" size={20} />
            <Text className="font-black text-white">{t("editor.rotate")}</Text>
          </Pressable>
          {cutout && (
            <Pressable
              testID="media-editor-cutout"
              accessibilityRole="button"
              disabled={!shown}
              onPress={() => setCutting(shown)}
              className={`min-h-11 flex-row items-center gap-2 rounded-full bg-white/15 px-4 ${shown ? "" : "opacity-50"}`}
            >
              <Sparkles color="white" size={20} />
              <Text className="font-black text-white">{t("editor.tool.cutout")}</Text>
            </Pressable>
          )}
          {aspect === undefined && (
            <View
              className="flex-row gap-1 rounded-full bg-white/15 p-1"
              accessibilityRole="radiogroup"
            >
              {([false, true] as const).map((option) => (
                <Pressable
                  key={String(option)}
                  testID={option ? "media-editor-square" : "media-editor-original"}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: square === option }}
                  onPress={() => {
                    setFailed(false);
                    setSquare(option);
                  }}
                  className={`min-h-9 justify-center rounded-full px-3 ${square === option ? "bg-white" : ""}`}
                >
                  <Text className={`font-black ${square === option ? "text-black" : "text-white"}`}>
                    {t(option ? "editor.aspect.square" : "editor.aspect.original")}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
        {aspect === undefined && (
          <View className="flex-row justify-center gap-2 px-4 pb-4">
            <Button variant="secondary" testID="media-editor-skip" onPress={onSkip}>
              {t("editor.skip")}
            </Button>
            {onSkipRest && (
              <Button variant="ghost" testID="media-editor-skip-rest" onPress={onSkipRest}>
                {t("editor.skipRest")}
              </Button>
            )}
          </View>
        )}
      </SafeAreaView>
    </DarkStage>
  );
}
