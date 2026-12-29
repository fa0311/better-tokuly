import { base64 } from "@scure/base";
import { errorReason, media } from "@tokuly/api";
import { MEDIA_ANSWERS } from "@tokuly/core/media/answers";
import {
  BRUSH,
  type CutoutFrame,
  type CutoutSettings,
  type CutoutTool,
  TOLERANCE,
  ZOOM_STEP,
} from "@tokuly/cutout/protocol";
import {
  Eraser,
  Hand,
  Maximize,
  Paintbrush,
  Redo2,
  RotateCcw,
  Sparkles,
  Undo2,
  Wand2,
  ZoomIn,
  ZoomOut,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { discardsUnsent } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { Section } from "#/components/page";
import { UnsentChoices } from "#/components/sheet-text";
import { Slider } from "#/components/slider";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useCutoutStage } from "./cutout-stage";
import type { LocalMedia } from "./posts";

const TOOLS = [
  ["move", Hand],
  ["erase", Eraser],
  ["restore", Paintbrush],
  ["wand", Wand2],
] as const satisfies readonly (readonly [CutoutTool, unknown])[];

/**
 * The cut-out, as on the web: removes a picture's background by the server's model, by brush or by
 * colour, with a white sticker outline if wanted. `frame="stamp"` hands back the square of a stamp
 * as it is shown, `frame="picture"` the whole picture. It fills the screen it is put on.
 */
export function CutoutEditor({
  picture,
  frame,
  onBack,
  backLabel,
  onDone,
  doneLabel,
}: {
  picture: LocalMedia;
  frame: CutoutFrame;
  onBack(): void;
  backLabel: string;
  onDone(cut: LocalMedia): void;
  doneLabel: string;
}) {
  const { t } = useTranslation("media");
  const { colors } = useTheme();
  const [settings, setSettings] = useState<CutoutSettings>({
    tool: "move",
    brush: BRUSH.start,
    tolerance: TOLERANCE.start,
    outline: frame === "stamp",
  });
  const { tool, brush, tolerance, outline } = settings;
  const change = (part: Partial<CutoutSettings>) =>
    setSettings((current) => ({ ...current, ...part }));
  const stage = useCutoutStage({ picture, frame, settings });
  const [room, setRoom] = useState<{ width: number; height: number }>();
  const [finding, setFinding] = useState(false);
  const [exporting, setExporting] = useState(false);
  const ready = stage.status === "ready";

  /** The server's model finds the subject; false when there is no background to take away. */
  const cutOutSubject = async (): Promise<boolean> => {
    const owner = currentAccount() ?? null;
    const { base64: jpeg } = await stage.call("jpeg");
    const found = await asAccount(
      ({ api }) => api.service(media.MediaService).cutOutSubject({ image: base64.decode(jpeg) }),
      owner,
    );
    // Another account took over meanwhile: its answer is nobody's.
    if (!found) return true;
    return stage.call("cutSubject", { type: "image/png", base64: base64.encode(found.mask) });
  };
  const removeBackground = async () => {
    setFinding(true);
    try {
      const cut = await cutOutSubject().catch((error: unknown) => {
        // This server has no model: the colour of the corners goes instead, tuned by the slider.
        if (errorReason(error) === "CUTOUT_UNAVAILABLE") return stage.call("cutColour");
        throw error;
      });
      if (!cut) say(MEDIA_ANSWERS, "editor.cutout.magicNothing");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "media" }));
    } finally {
      setFinding(false);
    }
  };

  /** The only way back on the screen: it asks over what was cut by hand, as the back button does. */
  const back = async () => {
    if (!stage.state?.canUndo || (await discardsUnsent())) onBack();
  };

  const finish = async () => {
    setExporting(true);
    try {
      const cut = await stage.result();
      if (cut) onDone(cut);
      else say(MEDIA_ANSWERS, "editor.cutout.nothingLeft");
    } catch {
      say(MEDIA_ANSWERS, "editor.exportFailed");
    } finally {
      setExporting(false);
    }
  };

  if (stage.status === "failed")
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6" testID="cutout-failed">
        <Text className="text-5xl">🙈</Text>
        <Text className="font-black text-ink">{t("editor.loadFailed")}</Text>
        <Button center variant="secondary" testID="cutout-back" onPress={onBack}>
          {backLabel}
        </Button>
      </View>
    );

  // As large as the room above the controls allows, in the frame's shape.
  const ratio = stage.state ? stage.state.width / stage.state.height : 1;
  const width = room ? Math.min(room.width, room.height * ratio) : 0;
  const step = (name: "undo" | "redo" | "reset" | "fit", Icon: typeof Undo2, disabled = !ready) => (
    <IconButton
      testID={`cutout-${name}`}
      label={t(`editor.cutout.${name}`)}
      icon={<Icon size={20} color={colors.ink} />}
      disabled={disabled}
      onPress={() => stage.tell(name)}
    />
  );
  const zoom = (name: "zoomIn" | "zoomOut", Icon: typeof ZoomIn, factor: number) => (
    <IconButton
      testID={`cutout-${name}`}
      label={t(`editor.cutout.${name}`)}
      icon={<Icon size={20} color={colors.ink} />}
      disabled={!ready}
      onPress={() => stage.tell("zoom", factor)}
    />
  );
  return (
    <View className="flex-1 gap-3 px-4 pb-3" testID="cutout-editor">
      <UnsentChoices changed={stage.state?.canUndo ?? false} />
      <View className="flex-row items-center justify-between py-2">
        <Button
          variant="ghost"
          testID="cutout-back"
          disabled={exporting}
          onPress={() => void back()}
        >
          {backLabel}
        </Button>
        <Button
          testID="cutout-done"
          loading={exporting}
          disabled={!ready || finding}
          onPress={() => void finish()}
        >
          {doneLabel}
        </Button>
      </View>
      <View
        testID="cutout-stage-room"
        // In from the page's edge, where the system's back gesture would take the line: it is taller
        // than a `DragArea` may be.
        className="mx-5 flex-1 items-center justify-center"
        onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout)}
      >
        {room && (
          <View
            testID="cutout-stage"
            accessibilityLabel={t("editor.cutout.stage")}
            className="overflow-hidden rounded-3xl border-2 border-ink bg-surface"
            style={{ width, height: width / ratio }}
          >
            {stage.element}
            {!ready && (
              <View className="absolute inset-0 items-center justify-center bg-surface">
                <ActivityIndicator color={colors.brand} />
              </View>
            )}
          </View>
        )}
      </View>
      <View className="flex-row items-center justify-between">
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("editor.cutout.tools")}
          className="flex-row gap-1 rounded-full bg-surface-2 p-1"
        >
          {TOOLS.map(([value, Icon]) => (
            <Pressable
              key={value}
              testID={`cutout-tool-${value}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: tool === value }}
              accessibilityLabel={t(`editor.cutout.tool.${value}`)}
              hitSlop={4}
              onPress={() => change({ tool: value })}
              className={`h-10 w-12 items-center justify-center rounded-full ${tool === value ? "border-2 border-ink bg-surface" : ""}`}
            >
              <Icon size={20} color={tool === value ? colors.ink : colors["ink-soft"]} />
            </Pressable>
          ))}
        </View>
        <View className="flex-row gap-1">
          {step("undo", Undo2, !stage.state?.canUndo)}
          {step("redo", Redo2, !stage.state?.canRedo)}
          {step("reset", RotateCcw)}
        </View>
      </View>
      {/* As high for every tool: the stage above does not move when one is chosen. */}
      <View className="h-20 justify-center rounded-2xl bg-surface-2 px-3">
        {tool === "move" ? (
          <View className="flex-row items-center gap-1">
            <Text className="flex-1 text-sm font-bold text-ink-soft">
              {t("editor.cutout.moveHint")}
            </Text>
            {zoom("zoomOut", ZoomOut, 1 / ZOOM_STEP)}
            {zoom("zoomIn", ZoomIn, ZOOM_STEP)}
            {step("fit", Maximize)}
          </View>
        ) : tool === "wand" ? (
          <Text className="text-sm font-bold text-ink-soft">{t("editor.cutout.wandHint")}</Text>
        ) : (
          <Slider
            testID="cutout-brush"
            label={t("editor.cutout.brushSize")}
            min={BRUSH.min}
            max={BRUSH.max}
            value={brush}
            onChange={(value) => change({ brush: value })}
          />
        )}
      </View>
      <View className="flex-row items-center gap-3">
        <Button
          variant="lime"
          size="sm"
          testID="cutout-magic"
          icon={<Sparkles size={16} color={INK_ON_BRIGHT} />}
          loading={finding}
          disabled={!ready}
          onPress={() => void removeBackground()}
        >
          {t("editor.cutout.magic")}
        </Button>
        <View className="flex-1">
          <Slider
            testID="cutout-tolerance"
            label={t("editor.cutout.tolerance")}
            min={TOLERANCE.min}
            max={TOLERANCE.max}
            value={tolerance}
            onChange={(value) => change({ tolerance: value })}
          />
        </View>
      </View>
      <Section>
        <SwitchRow
          testID="cutout-outline"
          label={t("editor.cutout.outline")}
          value={outline}
          onChange={(value) => change({ outline: value })}
        />
      </Section>
    </View>
  );
}
