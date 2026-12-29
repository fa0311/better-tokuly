import { languageDirection, normalizeLanguage } from "@tokuly/i18n/language";
import { type Href, router } from "expo-router";
import { ArrowLeft, ChevronLeft } from "lucide-react-native";
import { createContext, type ReactNode, useContext } from "react";
import { useTranslation } from "react-i18next";
import { Platform, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "#/components/icon-button";
import { OfflineLine } from "#/components/offline-note";
import { useTheme } from "#/lib/theme";

/**
 * Back to the screen before this one; to `fallback` when there is none under it (the screen was
 * opened by a link or a notification), so the way back never does nothing.
 */
export function goBack(fallback: Href = "/"): void {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** The one mark of a way back: the arrow the phone's own headers have, pointing where one came from. */
export function BackMark({ size = 24, color }: { size?: number; color?: string }) {
  const { i18n } = useTranslation();
  const { colors } = useTheme();
  const Arrow = Platform.OS === "ios" ? ChevronLeft : ArrowLeft;
  const mirrored = languageDirection(normalizeLanguage(i18n.language)) === "rtl";
  return (
    <Arrow
      size={size}
      color={color ?? colors.ink}
      style={{ transform: [{ scaleX: mirrored ? -1 : 1 }] }}
    />
  );
}

/**
 * The way back of a screen that draws its own header (a conversation, a mini app) or none (a
 * player): the same arrow, size and place as the native header's. Every other screen gets the
 * native one from the navigator. `onMedia`: over a picture or a video.
 */
export function BackButton({
  fallback,
  onPress,
  onMedia = false,
  testID,
}: {
  /** Where it goes when nothing is under the screen. */
  fallback?: Href;
  /** A screen with steps of its own (a page of the web inside it) goes back itself. */
  onPress?(): void;
  onMedia?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation("common");
  return (
    <IconButton
      testID={testID}
      look={onMedia ? "glass" : "bar"}
      label={t("actions.back")}
      onPress={onPress ?? (() => goBack(fallback))}
      icon={<BackMark color={onMedia ? "#ffffff" : undefined} />}
    />
  );
}

/** The page a header leads back to stands beside it on this window: that pane has the way back. */
export const BackBeside = createContext(false);

/**
 * The header of a screen that cannot use the native one, since what stands in the title's place
 * is more than a name (a conversation's face and state, a mini app's icon and maker): the way
 * back, the title's place (`children`) and the screen's controls (`actions`, `IconButton`s with
 * `look="bar"`), at the native header's height, and taller only where large text needs the room for
 * two lines (the same before and after they are there).
 */
export function ScreenHeader({
  fallback,
  backTestID,
  actions,
  children,
}: {
  fallback?: Href;
  backTestID?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { fontScale } = useWindowDimensions();
  const beside = useContext(BackBeside);
  return (
    <View
      style={{ height: Math.max(56, 40 * fontScale + 8) }}
      className={`flex-row items-center gap-1 border-b border-line bg-bg ${beside ? "pr-1 pl-3" : "px-1"}`}
    >
      {!beside && <BackButton fallback={fallback} testID={backTestID} />}
      <View className="min-w-0 flex-1 flex-row items-center gap-2">{children}</View>
      {actions}
    </View>
  );
}

/** The way back laid over the top corner of a stage (a player), where a `ScreenHeader` has it. */
export function FloatingBack({ fallback, testID }: { fallback?: Href; testID?: string }) {
  return (
    <View className="absolute top-2 left-1.5">
      <BackButton onMedia fallback={fallback} testID={testID} />
    </View>
  );
}

/**
 * The frame of a page without a bar: its banner starts at the top, and the way back stays over the
 * corner where a header has it while the page scrolls under it (a profile, a channel, a community).
 * Its screen's entry has `headerShown: false`.
 */
export function BannerPage({ fallback, children }: { fallback?: Href; children: ReactNode }) {
  const { top } = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: top }}>
      <View className="flex-1">
        {children}
        <View className="absolute top-1.5 left-1.5 flex-row items-center gap-2">
          <BackButton onMedia fallback={fallback} testID="banner-back" />
          <OfflineLine className="h-6 rounded-full bg-surface px-2" />
        </View>
      </View>
    </View>
  );
}
