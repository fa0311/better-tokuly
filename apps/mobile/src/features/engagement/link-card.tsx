import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type engagement, media } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { DEFAULT_TIME_ZONE } from "@tokuly/core/format";
import {
  actedLink,
  askedDays,
  type LinkCard as Card,
  changedLinkTarget,
  linkCardOf,
  linkCardTopic,
  linkStateKey,
  linkTargetKeys,
  linkTargetLoader,
  namedLink,
  pendingPreviewQuery,
  textInLine,
} from "@tokuly/core/link-cards";
import { firstOwnLink, ownLinkPath } from "@tokuly/core/links";
import { reread } from "@tokuly/core/query";
import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { UserFace, UserHandle, UserName, useNameOf } from "#/components/identity";
import { openPath } from "#/features/history/open";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { useCardTopic } from "#/lib/card-topic";
import { mediaUrl, SERVER_URL } from "#/lib/config";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { useTheme } from "#/lib/theme";
import { LINK_ACTIONS } from "#/seams/link-actions";
import { engagementClient } from "./data";
import { useShowOnMap } from "./show-on-map";
import { OwnPageCard, SiteCard } from "./site-card";

/** The links of one moment (a conversation opening, a timeline page) are asked for together. */
const loadLinkTarget = linkTargetLoader(engagementClient);

/** What a link to this server names, as the viewer may see it. */
export function useLinkCard(url: string | undefined): Card | undefined {
  const query = useQuery({
    queryKey: linkTargetKeys.target(url ?? ""),
    queryFn: () => loadLinkTarget(url ?? ""),
    enabled: Boolean(url),
    // What no event tells (an event starting by the clock) is right the next time the card is shown.
    staleTime: 60_000,
  });
  return linkCardOf(query);
}

/**
 * A text on one line, as a quote shows it: its first link to one of this server's own things reads
 * as what it names. Chat has its own (`features/chat/named-link.ts`), which asks nothing about a
 * secret talk and knows mini apps.
 */
export function useTextInLine(text: string): string {
  // Its words: the line is drawn again when the language changes.
  useTranslation("engagement");
  const nameOf = useNameOf();
  const url = ownLinkIn(text);
  const card = useLinkCard(url);
  return textInLine(text, url ? namedLink(i18n, url, card, nameOf) : undefined);
}

/**
 * Keeps the state of a card on screen right (`docs/domains/engagement.md`,
 * "Links to things"): its thing's topic is followed while it is to come or on,
 * and whatever tells of a change to it has the link read again.
 */
export function useLinkCardLive(url: string, card: Card | undefined): void {
  const queryClient = useQueryClient();
  const shown = card?.status === "available" ? card.subject.id : undefined;
  const readAgain = () => void reread(queryClient, [linkTargetKeys.target(url)]);
  useCardTopic(linkCardTopic(card), readAgain);
  useEffect(() => {
    if (!shown) return;
    return realtime().onFrame((frame) => {
      if (changedLinkTarget(frame.body) === shown)
        void reread(queryClient, [linkTargetKeys.target(url)]);
    });
  }, [queryClient, url, shown]);
}

export interface LinkCardProps {
  /** An address of this server, as written in a text. */
  url: string;
  /** What it is called where it names no thing (a mini app in the share screen). */
  title?: string;
  /** Opens the page (default: the app's screen for it, else the web one). */
  onOpen?(url: string): void;
  /** Called as the card takes the person to another screen: what stands over the page (a story) closes. */
  onLeave?(): void;
  /** Where the text around it has a menu under a long press (a message): the card has it too. */
  onLongPress?(): void;
  /** In a conversation: a plan's and an event's card has what can be done with it under it. */
  actions?: boolean;
}

const FRAME = "w-80 max-w-full flex-row items-center gap-3 rounded-2xl border-2 bg-surface p-3";

/** Every card has one height, so what is under it does not move when it arrives; large text gets more. */
export const useCardHeight = () => Math.max(112, 84 * useWindowDimensions().fontScale + 28);

/**
 * The room of a card whose link is being read, as large as every card; `actionsOf` is the text with
 * the link of one with `actions`, whose row has its room too.
 */
export function LinkCardPending({ actionsOf }: { actionsOf?: string }) {
  const link = actionsOf && ownLinkIn(actionsOf);
  return (
    <View className="w-80 max-w-full gap-2">
      <View
        testID="link-card-pending"
        style={{ height: useCardHeight() }}
        className="rounded-2xl bg-surface-2"
      />
      {link && actedLink(link) && <View className={ACTIONS} />}
    </View>
  );
}

/** The row of what can be done with a thing, under its card: one row, before it is known as well. */
const ACTIONS = "min-h-11";

/**
 * The card of a link to one of this server's own things (a note, a video, a
 * place, a profile, a plan…), under any text that links to it; the web's
 * `LinkCard`, under the same name. Who it is by where the thing has a byline,
 * its picture, what it is, its title and what is going on with it. It follows
 * the viewer's access, not the sender's: a thing the viewer may not see, or
 * that is gone, says only that. An address that names none (a page of the app)
 * has its own card, in the same room.
 *
 *   <LinkCard url="https://…/notes/…" />
 */
export function LinkCard({ actions, ...props }: LinkCardProps) {
  const card = useLinkCard(props.url);
  const acted = actions ? actedLink(props.url) : undefined;
  if (!card) return <LinkCardPending actionsOf={actions ? props.url : undefined} />;
  if (!acted) return <NamedCard {...props} />;
  const Actions = card.status === "available" ? LINK_ACTIONS[acted] : undefined;
  return (
    <View className="w-80 max-w-full gap-2">
      <NamedCard {...props} />
      <View testID="link-card-actions" className={ACTIONS}>
        {Actions && card.status === "available" && <Actions id={card.subject.id} />}
      </View>
    </View>
  );
}

/**
 * The days a date poll asks and how many answered. The poll's title has one line and these are set close, so that the
 * card keeps its height where a bubble leaves it little width.
 */
function AskedDates({ asked }: { asked: engagement.AskedDates }) {
  const { t, i18n } = useTranslation("engagement");
  const zone = useMe()?.timeZone || DEFAULT_TIME_ZONE;
  return (
    <View testID="link-card-asked" className="mt-0.5">
      <Text numberOfLines={2} className="text-xs leading-[15px] font-bold text-ink-soft">
        {askedDays(asked, i18n.language, zone)}
      </Text>
      <Text numberOfLines={1} className="text-xs leading-[15px] font-bold text-ink-soft">
        {t("link.answered", { answered: asked.answeredCount, total: asked.participantCount })}
      </Text>
    </View>
  );
}

function NamedCard({
  url,
  title: called,
  onOpen,
  onLeave,
  onLongPress,
}: Omit<LinkCardProps, "actions">) {
  const { t } = useTranslation("engagement");
  const { colors } = useTheme();
  const height = useCardHeight();
  const card = useLinkCard(url);
  useLinkCardLive(url, card);
  const [failed, setFailed] = useState<string>();
  if (!card) return null;
  const open = () => {
    onLeave?.();
    if (onOpen) onOpen(url);
    else openPath(ownLinkPath(url));
  };
  if (card.status === "plain")
    return (
      <OwnPageCard
        url={url}
        title={called}
        height={height}
        onPress={open}
        onLongPress={onLongPress}
      />
    );

  if (card.status === "unavailable") {
    return (
      <View
        testID="link-card-unavailable"
        style={{ height }}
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
  const state = linkStateKey(card);
  const title = card.title || t("subjects.untitled");
  const person = card.kind === "user" ? card.owner : undefined;
  const picked = mediaUrl(card.imageUrl);
  const image = picked === failed ? undefined : picked;
  return (
    <View className="w-80 max-w-full">
      <Pressable
        testID="link-card"
        style={{ height }}
        accessibilityRole="link"
        accessibilityLabel={t("link.open", {
          title: person ? kind : [kind, title, state && t(state)].filter(Boolean).join(" "),
        })}
        onLongPress={onLongPress}
        delayLongPress={300}
        onPress={open}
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
            <Text className="text-2xl">{card.emoji}</Text>
          </View>
        )}
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-[11px] font-black text-brand">
            {kind}
          </Text>
          {person ? (
            <>
              <UserName user={person} link={false} size="sm" />
              <UserHandle user={person} size="xs" />
            </>
          ) : (
            <>
              <Text numberOfLines={card.askedDates ? 1 : 2} className="text-sm font-black text-ink">
                {title}
              </Text>
              {card.askedDates ? <AskedDates asked={card.askedDates} /> : null}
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
        {state ? (
          // In the corner, out of the way of the text: a state that comes or goes moves nothing.
          // Drawn by hand: smaller than a chip, over the card.
          <Text
            testID="link-card-state"
            className={`absolute top-2 right-2 overflow-hidden rounded-full px-1.5 text-[10px] font-black ${
              card.state === "onAir" ? "bg-coral text-[#17122b]" : "bg-surface-3 text-ink-soft"
            }`}
          >
            {t(state)}
          </Text>
        ) : null}
      </Pressable>
      <OnMapButton subject={card.subject} onLeave={onLeave} />
    </View>
  );
}

/** A post on the map opens there too: under the arrow, where the card has nothing else. */
function OnMapButton({ subject, onLeave }: { subject: Subject; onLeave?(): void }) {
  const [entry] = useShowOnMap(subject);
  if (!entry) return null;
  return (
    <Pressable
      testID="link-card-on-map"
      accessibilityRole="button"
      accessibilityLabel={entry.label}
      onPress={() => {
        onLeave?.();
        entry.onPress();
      }}
      className="absolute right-0 bottom-0 size-11 items-center justify-center active:opacity-70"
    >
      {entry.icon}
    </Pressable>
  );
}

/**
 * The card of the first link in `text` that points at one of this server's
 * own things; when the text has none, the card of `preview`, its first link to
 * another site. For every text people write: messages, notes, replies,
 * comments, threads, plans, bios, answers. `fallback` is for texts whose
 * changes are pushed (messages, notes), which draw `SiteCard` themselves.
 */
export function TextLinkCard({
  text,
  preview,
  fallback,
  ...card
}: {
  text: string;
  preview?: media.LinkPreview;
  fallback?: ReactNode;
} & Omit<LinkCardProps, "url">): ReactNode {
  const url = ownLinkIn(text);
  if (url) return <LinkCard url={url} {...card} />;
  return fallback ?? (preview ? <ReadSiteCard key={preview.url} preview={preview} /> : null);
}

/**
 * `SiteCard` for a text whose changes nobody pushes: a preview that came before its site was asked
 * is read once, by whoever is signed in, and fills the card in place.
 */
function ReadSiteCard({ preview }: { preview: media.LinkPreview }) {
  const signedIn = Boolean(useMe());
  const pending = preview.state === media.LinkPreviewState.PENDING;
  const { data } = useQuery({
    ...pendingPreviewQuery(() => api().service(media.MediaService), preview.url),
    enabled: pending && signedIn,
  });
  return <SiteCard preview={(pending && data) || preview} />;
}

/** The first link in `text` to one of this server's own addresses. */
export function ownLinkIn(text: string): string | undefined {
  return firstOwnLink(text, SERVER_URL);
}
