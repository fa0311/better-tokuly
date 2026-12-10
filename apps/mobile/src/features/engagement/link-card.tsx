import { useQuery } from "@tanstack/react-query";
import { SUBJECT_TYPE_EMOJI } from "@tokuly/core/engagement";
import {
  type LinkCard as Card,
  linkTargetKeys,
  linkTargetLoader,
  toLinkCard,
} from "@tokuly/core/link-cards";
import { firstOwnLink, ownLinkPath } from "@tokuly/core/links";
import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace, UserHandle, UserName } from "#/components/identity";
import { openPath } from "#/features/history/open";
import { mediaUrl, SERVER_URL } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { engagementClient } from "./data";

/** The links of one moment (a conversation opening, a timeline page) are asked for together. */
const loadLinkTarget = linkTargetLoader(engagementClient);

/** What a link to this server names, as the viewer may see it. */
export function useLinkCard(url: string | undefined): Card | undefined {
  const query = useQuery({
    queryKey: linkTargetKeys.target(url ?? ""),
    queryFn: () => loadLinkTarget(url ?? ""),
    enabled: Boolean(url),
    // A stream goes on air and ends; a minute is fresh enough for a card.
    staleTime: 60_000,
  });
  if (query.isLoadingError) return { status: "plain" };
  return query.isSuccess ? toLinkCard(query.data) : undefined;
}

export interface LinkCardProps {
  /** An address of this server, as written in a text. */
  url: string;
  /** Shown when the link names no thing, and while that is not known yet (the preview of any link). */
  fallback?: ReactNode;
  /** Opens the page (default: the app's screen for it, else the web one). */
  onOpen?(url: string): void;
}

const FRAME = "w-80 max-w-full flex-row items-center gap-3 rounded-2xl border-2 bg-surface p-3";

/**
 * The card of a link to one of this server's own things (a note, a video, a
 * place, a profile, a plan…), under any text that links to it; the web's
 * `LinkCard`, under the same name. Who it is by where the thing has a byline,
 * its picture, what it is, its title and what is going on with it. It follows
 * the viewer's access, not the sender's: a thing the viewer may not see, or
 * that is gone, says only that.
 *
 *   <LinkCard url="https://…/notes/…" fallback={<Preview />} />
 */
export function LinkCard({ url, fallback = null, onOpen }: LinkCardProps) {
  const { t } = useTranslation("engagement");
  const { colors } = useTheme();
  const card = useLinkCard(url);
  const [failed, setFailed] = useState<string>();
  if (!card || card.status === "plain") return fallback;

  if (card.status === "unavailable") {
    return (
      <View
        testID="link-card-unavailable"
        className={`${FRAME} border-dashed border-line`}
        accessible
      >
        <Text className="text-2xl">🫥</Text>
        <View className="min-w-0 flex-1">
          <Text className="text-sm font-black text-ink-soft">{t("link.unavailable")}</Text>
          <Text className="text-xs text-ink-faint">{t("link.unavailableHint")}</Text>
        </View>
      </View>
    );
  }

  const kind = t(`subjects.${card.kind}`);
  const title = card.title || t("subjects.untitled");
  const person = card.kind === "user" ? card.owner : undefined;
  const picked = mediaUrl(card.imageUrl);
  const image = picked === failed ? undefined : picked;
  return (
    <Pressable
      testID="link-card"
      accessibilityRole="link"
      accessibilityLabel={t("link.open", { title: person ? kind : `${kind} ${title}` })}
      onPress={() => (onOpen ? onOpen(url) : openPath(ownLinkPath(url)))}
      className={`${FRAME} border-line active:bg-surface-2`}
    >
      {person ? (
        <UserFace user={person} link={false} size="md" />
      ) : image ? (
        <Image
          source={image}
          contentFit="cover"
          onError={() => setFailed(picked)}
          style={{
            width: 56,
            height: 56,
            borderRadius: 12,
            borderWidth: 2,
            borderColor: colors.line,
          }}
        />
      ) : (
        <View className="size-14 items-center justify-center rounded-xl border-2 border-line bg-surface-2">
          <Text className="text-2xl">{SUBJECT_TYPE_EMOJI[card.kind]}</Text>
        </View>
      )}
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text numberOfLines={1} className="shrink text-[11px] font-black text-brand">
            {kind}
          </Text>
          {card.state ? (
            <Text
              className={`overflow-hidden rounded-full px-1.5 text-[10px] font-black ${
                card.state === "onAir" ? "bg-coral text-white" : "bg-surface-3 text-ink-soft"
              }`}
            >
              {t(`link.state.${card.state}`)}
            </Text>
          ) : null}
        </View>
        {person ? (
          <>
            <UserName user={person} link={false} size="sm" />
            <UserHandle user={person} size="xs" />
          </>
        ) : (
          <>
            <Text numberOfLines={2} className="text-sm font-black text-ink">
              {title}
            </Text>
            {card.owner ? (
              <View className="mt-0.5 min-w-0 flex-row items-center gap-1">
                <UserFace user={card.owner} link={false} size="xs" />
                <UserName
                  user={card.owner}
                  link={false}
                  size="xs"
                  className="font-bold text-ink-soft"
                />
              </View>
            ) : null}
          </>
        )}
      </View>
      <ChevronRight size={20} color={colors["ink-faint"]} />
    </Pressable>
  );
}

/**
 * The card of the first link in `text` that points at one of this server's
 * own things; `fallback` (or nothing) when the text has none. For every text
 * people write: messages, notes, replies, comments, threads, plans, bios,
 * answers.
 */
export function TextLinkCard({
  text,
  ...card
}: { text: string } & Omit<LinkCardProps, "url">): ReactNode {
  // Most texts hold no address of this server: those cost one string search.
  const url = text.includes(HOST) ? firstOwnLink(text, SERVER_URL) : undefined;
  return url ? <LinkCard url={url} {...card} /> : (card.fallback ?? null);
}

const HOST = SERVER_URL.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
