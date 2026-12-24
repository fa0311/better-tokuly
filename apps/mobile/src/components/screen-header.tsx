import { languageDirection, normalizeLanguage } from "@tokuly/i18n/language";
import { type Href, router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { createContext, type ReactNode, useContext } from "react";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { useTheme } from "#/lib/theme";

/**
 * Back to the screen before this one; to `fallback` when there is none under it (the screen was
 * opened by a link or a notification), so the way back never does nothing.
 */
export function goBack(fallback: Href = "/"): void {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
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
  const { t, i18n } = useTranslation("common");
  const { colors } = useTheme();
  const direction = languageDirection(normalizeLanguage(i18n.language));
  return (
    <IconButton
      testID={testID}
      look={onMedia ? "glass" : "bar"}
      label={t("actions.back")}
      onPress={onPress ?? (() => goBack(fallback))}
      icon={
        <ChevronLeft
          size={26}
          color={onMedia ? "#ffffff" : colors.ink}
          style={{ transform: [{ scaleX: direction === "rtl" ? -1 : 1 }] }}
        />
      }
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
