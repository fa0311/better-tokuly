import { media } from "@tokuly/api";
import {
  addressPreview,
  type SiteCard as Card,
  SITE_CARD,
  siteCard,
} from "@tokuly/core/link-cards";
import { linkPreviewImage } from "@tokuly/core/media";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import { Link2, Play } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, useWindowDimensions, View } from "react-native";
import { WebView } from "react-native-webview";
import { webScreenOpened } from "#/features/web/open-screens";
import { SERVER_URL } from "#/lib/config";
import { useTheme } from "#/lib/theme";

const BOX = "w-80 max-w-full overflow-hidden rounded-2xl border-2 border-line bg-surface";

export interface SiteCardProps {
  preview: media.LinkPreview;
  /** Opens the link (default: the in-app browser, as links in a message do). */
  onOpen?(url: string): void;
  /** Where the text around it has a menu under a long press (a message): the card has it too. */
  onLongPress?(): void;
  /** Its width, where it is not a message's. */
  className?: string;
}

/**
 * The card of a link to another site, under a message or a note; the web's `SiteCard`, under the
 * same name. It is there with the text, in the size its address gives it (`siteCard` of
 * `@tokuly/core/link-cards`), and what the server finds fills it. YouTube and Spotify play in place
 * once pressed; nothing is loaded from them before. In a list, give it the key of its row's item.
 */
export function SiteCard({ preview, onOpen = openOutside, onLongPress, className }: SiteCardProps) {
  const height = Math.max(SITE_CARD.row, useLinesHeight());
  const card = siteCard(preview);
  if (card.player)
    return <PlayerCard card={card} onLongPress={onLongPress} className={className} />;
  return (
    <Pressable
      testID="site-card"
      accessibilityRole="link"
      accessibilityState={{ busy: card.state === "pending" }}
      onPress={() => onOpen(card.url)}
      onLongPress={onLongPress}
      delayLongPress={300}
      style={{ height }}
      className={`${BOX} flex-row active:bg-surface-2 ${className ?? ""}`}
    >
      <Row card={card} />
    </Pressable>
  );
}

const openOutside = (url: string) => void WebBrowser.openBrowserAsync(url);

/** The three lines and the room around them; large text gets more. */
const useLinesHeight = () =>
  SITE_CARD.lines * useWindowDimensions().fontScale + SITE_CARD.row - SITE_CARD.lines;

/**
 * The card of an address of this server that names no thing (`LinkCard`): a page like the
 * settings, in the room the card of a thing would have.
 */
export function OwnPageCard({
  url,
  title,
  height,
  onPress,
  onLongPress,
}: {
  url: string;
  title?: string;
  height: number;
  onPress(): void;
  onLongPress?(): void;
}) {
  const preview = addressPreview(url, media.LinkPreviewState.NONE);
  if (!preview) return null;
  const card = siteCard(preview);
  return (
    <Pressable
      testID="own-page-card"
      accessibilityRole="link"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      style={{ height }}
      className={`${BOX} flex-row active:bg-surface-2`}
    >
      <Row card={{ ...card, title: title || card.title }} />
    </Pressable>
  );
}

function Row({ card, children }: { card: Card; children?: ReactNode }) {
  return (
    <>
      <View className="aspect-square h-full items-center justify-center bg-surface-2">
        <Picture card={card} />
        {children}
      </View>
      <View className="min-w-0 flex-1 justify-center px-3">
        <Line height={16} className="text-[11px] font-bold text-ink-faint">
          {card.site}
        </Line>
        <Line height={20} className="text-sm font-black text-ink">
          {card.title}
        </Line>
        <Line height={16} className="text-xs text-ink-soft">
          {card.detail}
        </Line>
      </View>
    </>
  );
}

/** One line of fixed height, whatever stands in it. */
function Line({
  height,
  className,
  children,
}: {
  height: number;
  className: string;
  children: string;
}) {
  const { fontScale } = useWindowDimensions();
  return (
    <Text
      numberOfLines={1}
      style={{ lineHeight: height, height: height * fontScale }}
      className={className}
    >
      {children}
    </Text>
  );
}

/** The page's picture, else its site's icon, else a mark: all in the same place, only through this server. */
function Picture({ card }: { card: Card }) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState<string[]>([]);
  const usable = (url: string) => {
    const src = linkPreviewImage(url, SERVER_URL);
    return src && !failed.includes(src) ? src : undefined;
  };
  const picture = usable(card.imageUrl);
  const src = picture ?? usable(card.iconUrl);
  if (!src) return <Link2 size={24} color={colors["ink-faint"]} />;
  return (
    <Image
      testID="site-card-picture"
      source={src}
      recyclingKey={src}
      contentFit="cover"
      onError={() => setFailed((before) => [...before, src])}
      style={
        picture
          ? { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }
          : { width: 24, height: 24, borderRadius: 4 }
      }
    />
  );
}

function PlayerCard({
  card,
  onLongPress,
  className,
}: {
  card: Card;
  onLongPress?(): void;
  className?: string;
}) {
  const { t } = useTranslation("engagement");
  const [playing, setPlaying] = useState(false);
  const lines = useLinesHeight();
  const { player } = card;
  if (!player) return null;
  const video = player.frame === "video";
  const size = video
    ? { aspectRatio: SITE_CARD.video }
    : { height: Math.max(SITE_CARD.audio, lines) };
  const box = `${BOX} ${className ?? ""}`;
  if (playing)
    return (
      <View testID="site-player" style={size} className={box}>
        <Player src={player.src} />
      </View>
    );
  const mark = (
    <View className="absolute inset-0 items-center justify-center bg-black/20">
      <View className="size-12 items-center justify-center rounded-full bg-black/60">
        <Play size={24} color="#ffffff" fill="#ffffff" />
      </View>
    </View>
  );
  return (
    <Pressable
      testID="site-card"
      accessibilityRole="button"
      accessibilityLabel={t("link.play", { title: card.state === "card" ? card.title : card.site })}
      accessibilityState={{ busy: card.state === "pending" }}
      onPress={() => setPlaying(true)}
      onLongPress={onLongPress}
      delayLongPress={300}
      style={size}
      className={`${box} ${video ? "" : "flex-row"}`}
    >
      {video ? (
        <>
          <View className="absolute inset-0 items-center justify-center bg-surface-2">
            <Picture card={card} />
          </View>
          {mark}
          <View className="absolute inset-x-0 bottom-0 bg-black/60 px-3 py-1.5">
            <Line height={16} className="text-[11px] font-bold text-white">
              {card.site}
            </Line>
            <Line height={20} className="text-sm font-black text-white">
              {card.title}
            </Line>
          </View>
        </>
      ) : (
        <Row card={card}>{mark}</Row>
      )}
    </Pressable>
  );
}

/** The web view without extra props (`features/web/web-screen.tsx`). */
const PlayerWebView = WebView<object>;

/**
 * The site's own player, in a web view that keeps nothing. It stays on the player's pages: what is
 * pressed in it that leads elsewhere opens outside the app, as every link to another site.
 */
function Player({ src }: { src: string }) {
  // What it stored goes when the last web view closes (docs/develop/mobile.md, "Web screens").
  useEffect(() => webScreenOpened(), []);
  const pages = src.slice(0, src.indexOf("/embed/") + "/embed/".length);
  return (
    <PlayerWebView
      testID="site-player-view"
      // YouTube plays only where the page around it says who it is; the server's address is
      // what the web's player sends too (`strict-origin-when-cross-origin`).
      source={{ uri: src, headers: { Referer: `${SERVER_URL}/` } }}
      incognito
      sharedCookiesEnabled={false}
      thirdPartyCookiesEnabled={false}
      allowsInlineMediaPlayback
      allowsFullscreenVideo
      mediaPlaybackRequiresUserAction={false}
      allowFileAccess={false}
      setSupportMultipleWindows={false}
      onShouldStartLoadWithRequest={(request) => {
        if (request.isTopFrame === false || request.url.startsWith(pages)) return true;
        if (/^https?:/i.test(request.url)) void Linking.openURL(request.url).catch(() => {});
        return false;
      }}
      style={{ flex: 1, backgroundColor: "#000000" }}
    />
  );
}
