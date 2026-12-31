import type { common } from "@tokuly/api";
import {
  cardOffer,
  type MiniAppLink,
  miniAppHref,
  miniAppLinkAlone,
  readMiniAppLink,
} from "@tokuly/core/miniapps";
import { firstMiniAppLink } from "@tokuly/core/miniapps/first-link";
import { router } from "expo-router";
import { Sparkles } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { LinkCardPending, useCardHeight } from "#/features/engagement/link-card";
import { OwnPageCard } from "#/features/engagement/site-card";
import { WEB_URL } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { useMiniApp } from "./api";
import { CardFace } from "./card-face";
import { AppIcon } from "./parts";

/** The mini app a link in a message opens, if it is a link to one on this server. */
export function miniAppLinkOf(href: string): MiniAppLink | undefined {
  return readMiniAppLink(href, WEB_URL);
}

/** The mini app a message is nothing but the link of: its card stands for the whole message. */
export function miniAppAlone(text: string): MiniAppLink | undefined {
  return miniAppLinkAlone(text, WEB_URL);
}

/** Opens a mini app; with the conversation it was opened from, it can share a card back. */
export function openMiniApp(link: MiniAppLink, conversationId?: string): void {
  router.push({
    pathname: "/miniapps/[id]",
    params: {
      id: link.appId,
      ...(link.path ? { p: link.path } : {}),
      ...(conversationId ? { c: conversationId } : {}),
    },
  });
}

interface MiniAppCardProps {
  /** The conversation it stands in: opened with it, the mini app can share a card back. */
  conversationId?: string;
  /** On the colour of the person's own message. */
  mine?: boolean;
  /** The menu of what it stands in. */
  onLongPress?(): void;
}

/**
 * The card under a text (a chat message, a community's post): that of the first mini app it links
 * to, or `otherwise` for a text that links to none.
 */
export function TextMiniAppCard({
  text,
  otherwise,
  ...card
}: { text: string; otherwise: ReactNode } & MiniAppCardProps): ReactNode {
  const link = firstMiniAppLink(text, WEB_URL);
  return link ? <MiniAppCard link={link} {...card} /> : otherwise;
}

/**
 * A mini app's card, of what stands there: a card it shared (`card`), with its words and buttons, or a link to it
 * (`link`).
 */
export function MiniAppCard({
  link,
  card,
  ...props
}: MiniAppCardProps &
  ({ link: MiniAppLink; card?: undefined } | { card: common.MiniAppCard; link?: undefined })) {
  return card ? <PostedCard card={card} {...props} /> : <LinkedCard link={link} {...props} />;
}

/** A card the mini app shared: whoever may not open the mini app has its words without its buttons (`cardOffer`). */
function PostedCard({
  card,
  conversationId,
  mine,
  onLongPress,
}: { card: common.MiniAppCard } & MiniAppCardProps) {
  // Unread is quiet: the card says that it cannot be opened, and the page it opens says why.
  const query = useMiniApp(card.appId);
  return (
    <CardFace
      card={card}
      offer={cardOffer(card, query)}
      miniApp={query.data?.miniApp}
      mine={mine}
      onOpen={(path) => openMiniApp({ appId: card.appId, path }, conversationId)}
      onLongPress={onLongPress}
    />
  );
}

/**
 * A link to a mini app: its icon and name (two lines at most) and, under them,
 * a button that opens it with `conversationId`. One that cannot be opened (not
 * approved, taken down, for adults only) is an address like any other. All of
 * it, and the wait for it, takes the room every card of a link has.
 */
function LinkedCard({
  link,
  conversationId,
  mine = false,
  onLongPress,
}: { link: MiniAppLink } & MiniAppCardProps) {
  const { t } = useTranslation("miniapps");
  const { colors } = useTheme();
  const height = useCardHeight();
  // Unread is quiet: the link is an address like any other then, and the page it opens says what went wrong.
  const query = useMiniApp(link.appId);
  const miniApp = query.data?.miniApp;
  if (!miniApp && query.isPending) return <LinkCardPending />;
  const open = () => openMiniApp(link, conversationId);
  if (!miniApp)
    return (
      <OwnPageCard
        url={WEB_URL + miniAppHref(link.appId, { path: link.path })}
        height={height}
        onPress={open}
        onLongPress={onLongPress}
      />
    );
  return (
    <Pressable
      testID="mini-app-card"
      accessibilityRole="button"
      accessibilityLabel={`${miniApp.name} ${t("card.open")}`}
      onLongPress={onLongPress}
      delayLongPress={300}
      onPress={open}
      style={{ height }}
      className={`w-80 max-w-full justify-between rounded-2xl border-2 p-2.5 ${
        mine ? "border-on-brand/30 bg-on-brand/10" : "border-line bg-surface"
      }`}
    >
      {/* The name has the card's width (two lines at most); the button goes under it. */}
      <View className="flex-row items-center gap-3">
        <AppIcon icon={miniApp.icon} name={miniApp.name} />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-1">
            <Sparkles size={12} color={mine ? colors["on-brand"] : colors["ink-faint"]} />
            <Text
              className={`text-[11px] leading-4 font-bold ${mine ? "text-on-brand" : "text-ink-faint"}`}
            >
              {t("card.label")}
            </Text>
          </View>
          <Text
            numberOfLines={2}
            className={`text-sm leading-[18px] font-black ${mine ? "text-on-brand" : "text-ink"}`}
          >
            {miniApp.name}
          </Text>
        </View>
      </View>
      <View className={`items-center rounded-full py-1 ${mine ? "bg-on-brand" : "bg-brand"}`}>
        <Text
          className={`text-sm leading-5 font-black ${mine ? "text-brand-strong" : "text-on-brand"}`}
        >
          {t("card.open")}
        </Text>
      </View>
    </Pressable>
  );
}
