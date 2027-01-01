import type { common } from "@tokuly/api";
import type { CardOffer } from "@tokuly/core/miniapps";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { useEmojiText } from "#/features/emoji/emoji-text";
import type { dev } from "./api";
import { AppIcon } from "./parts";

/** How large the mini app's icon is on the line that says which app it is, and how high that line is. */
const ICON = 28;

/**
 * A posted card as it looks: the mini app's words, which app it is, and its buttons one under the other. How high it
 * is follows from the card alone, so it stands at its size before anything is known of the mini app: the app's line
 * and the buttons keep their room. In the share sheet it is this, and nothing of it can be pressed (`onOpen` left out).
 */
export function CardFace({
  card,
  offer,
  miniApp,
  mine = false,
  onOpen,
  onLongPress,
}: {
  card: common.MiniAppCard;
  offer: CardOffer;
  miniApp?: dev.MiniApp;
  /** On the colour of the person's own message. */
  mine?: boolean;
  /** Opens the mini app at a path of the card's. */
  onOpen?(path: string): void;
  /** The menu of what it stands in. */
  onLongPress?(): void;
}) {
  const { t } = useTranslation("miniapps");
  const draw = useEmojiText();
  const ink = mine ? "text-on-brand" : "text-ink";
  const quiet = mine ? "text-on-brand" : "text-ink-soft";
  const open = offer.state === "open";
  return (
    <View
      testID="mini-app-posted-card"
      pointerEvents={onOpen ? "auto" : "none"}
      className={`w-80 max-w-full gap-2.5 rounded-2xl border-2 p-2.5 ${
        mine ? "border-on-brand/30 bg-brand-strong" : "border-line bg-surface"
      }`}
    >
      <Pressable
        testID="mini-app-posted-card-open"
        accessibilityRole="button"
        accessibilityLabel={[card.title, card.text, miniApp?.name, t("card.open")]
          .filter(Boolean)
          .join(" ")}
        onPress={() => onOpen?.(offer.path)}
        onLongPress={onLongPress}
        delayLongPress={300}
        className="gap-2"
      >
        <View className="gap-0.5">
          <Text className={`text-base leading-6 font-black ${ink}`}>{draw(card.title, 18)}</Text>
          {card.text !== "" && (
            <Text className={`text-sm leading-5 ${ink}`}>{draw(card.text, 16)}</Text>
          )}
        </View>
        <View className="flex-row items-center gap-2" style={{ height: ICON }}>
          {miniApp ? (
            <AppIcon icon={miniApp.icon} name={miniApp.name} size={ICON} />
          ) : (
            <View
              className={mine ? "bg-on-brand/20" : "bg-surface-2"}
              style={{ width: ICON, height: ICON, borderRadius: Math.round(ICON * 0.28) }}
            />
          )}
          <Text numberOfLines={1} className={`min-w-0 flex-1 text-xs font-black ${quiet}`}>
            {miniApp ? draw(miniApp.name, 14) : t("card.label")}
          </Text>
        </View>
        {card.buttons.length === 0 && (
          <View className={`items-center rounded-full py-1 ${mine ? "bg-on-brand" : "bg-brand"}`}>
            <Text
              className={`text-sm leading-5 font-black ${mine ? "text-brand-strong" : "text-on-brand"}`}
            >
              {t("card.open")}
            </Text>
          </View>
        )}
      </Pressable>
      {card.buttons.length > 0 && (
        <View>
          {/* Out of sight they are out of reach too, but as high as they will be. */}
          <View
            testID="mini-app-posted-card-buttons"
            className={`gap-2 ${open ? "" : "opacity-0"}`}
            pointerEvents={open ? "auto" : "none"}
            accessibilityElementsHidden={!open}
            importantForAccessibility={open ? "auto" : "no-hide-descendants"}
          >
            {offer.buttons.map(({ label, path }, index) => (
              <Button
                key={index}
                testID={`mini-app-posted-card-button-${index}`}
                accessibilityLabel={label}
                variant="secondary"
                size="sm"
                block
                onPress={() => onOpen?.(path)}
                onLongPress={onLongPress}
              >
                {draw(label, 16)}
              </Button>
            ))}
          </View>
          {offer.state === "closed" && (
            <View className="absolute inset-0 items-center justify-center">
              <Text className={`text-center text-xs font-bold ${quiet}`}>{t("card.closed")}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
