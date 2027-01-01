import { search } from "@tokuly/api";
import { durationClock } from "@tokuly/core/format";
import { drawn } from "@tokuly/core/icons";
import {
  extraFlag,
  extraNumber,
  extraText,
  type HitFact,
  hitExtra,
  hitFacts,
  hitLine,
  isOnNow,
  titledPerson,
} from "@tokuly/core/search";
import { FACT_ICON_SHAPES, hasFactIcon } from "@tokuly/core/search/looks";
import { formatCoins } from "@tokuly/core/wallet";
import { Image } from "expo-image";
import { createLucideIcon, ListVideo } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Chip } from "#/components/card";
import {
  BotMark,
  UserFace,
  UserName,
  useHandleOf,
  useIdentity,
  useNameOf,
  VerifiedMark,
} from "#/components/identity";
import { Row } from "#/components/row";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { KindTile } from "./kind-tile";
import { Line } from "./line";

const K = search.SearchKind;

/** Text with the runs that matched the query marked, as on the web (never markup). */
function Segments({
  segments,
  fallback,
  className,
  lines,
}: {
  segments: search.TextSegment[];
  fallback: string;
  className: string;
  lines: number;
}) {
  if (!segments.length && !fallback) return null;
  return (
    <Text numberOfLines={lines} className={className}>
      {segments.length
        ? segments.map((segment, index) => (
            <Text
              key={index}
              className={segment.highlighted ? "bg-lime text-[#17122b]" : undefined}
            >
              {segment.text}
            </Text>
          ))
        : fallback}
    </Text>
  );
}

const FACT_ICONS = drawn(createLucideIcon, FACT_ICON_SHAPES);

/** What is said of a result, in one line under its title that goes on below where it is too long. */
function Facts({ facts }: { facts: HitFact[] }) {
  const { colors } = useTheme();
  if (facts.length === 0) return null;
  return (
    <View className="flex-row flex-wrap items-center gap-x-1.5">
      {facts.map(({ id, text }, index) => {
        const Icon = hasFactIcon(id) ? FACT_ICONS[id] : undefined;
        return (
          <View key={`${id}:${index}`} className="max-w-full shrink flex-row items-center gap-1">
            {index > 0 && !Icon && <Text className="text-sm text-ink-soft">·</Text>}
            {Icon && <Icon size={14} color={colors["ink-soft"]} />}
            <Text numberOfLines={1} className="shrink text-sm text-ink-soft">
              {text}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const MEDIA: readonly search.SearchKind[] = [K.VIDEO, K.SHORT, K.LIVE, K.CLIP, K.PLAYLIST];

function Mark({ live, children }: { live?: boolean; children: string }) {
  return (
    <Text
      className={`shrink-0 rounded-md px-1.5 text-[10px] leading-5 font-black ${live ? "bg-live text-[#17122b]" : "bg-surface-2 text-ink-soft"}`}
    >
      {children}
    </Text>
  );
}

/** The picture of something to watch, in its own shape, with how long it is or how much there is in it. */
function MediaPicture({ hit }: { hit: search.SearchHit }) {
  const extra = hitExtra(hit);
  const uri = mediaUrl(hit.imageUrl);
  const items = extraNumber(extra, "item_count");
  const seconds = extraNumber(extra, "duration_seconds") ?? 0;
  const corner = "absolute right-1 bottom-1 rounded-md bg-black/75 px-1.5";
  return (
    <View
      className={`shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-3 ${hit.kind === K.SHORT ? "aspect-[9/16] w-16" : "aspect-video w-28"}`}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" />
      ) : (
        <KindTile kind={hit.kind} size="line" />
      )}
      {hit.kind === K.PLAYLIST
        ? items !== undefined && (
            <View className={`${corner} flex-row items-center gap-1`}>
              <ListVideo size={12} color="white" />
              <Text className="text-xs leading-5 font-black text-white">{items}</Text>
            </View>
          )
        : hit.kind !== K.LIVE &&
          seconds > 0 && (
            <Text className={`${corner} text-xs leading-5 font-black text-white`}>
              {durationClock(Math.floor(seconds))}
            </Text>
          )}
    </View>
  );
}

/** What stands before a result: who it is of or from, its picture, or the icon of its kind. */
function Leading({ hit, line }: { hit: search.SearchHit; line: boolean }) {
  const extra = hitExtra(hit);
  const size = line ? "line" : "row";
  const pixels = line ? 36 : 44;
  const byPerson =
    hit.kind === K.USER ||
    (!line && (hit.kind === K.NOTE || hit.kind === K.ANSWER || hit.kind === K.SPACE));
  const person =
    hit.owner ??
    (hit.kind === K.USER
      ? { displayName: hit.title, handle: extraText(extra, "handle") }
      : undefined);
  if (byPerson && person)
    return (
      <View style={{ width: pixels }} className="items-center">
        <UserFace link={false} user={person} size={line ? "sm" : "md"} outlined={!line} />
      </View>
    );
  if (!line && MEDIA.includes(hit.kind)) return <MediaPicture hit={hit} />;
  const sensitive = hit.kind === K.EMOJI && extraFlag(extra, "sensitive");
  const uri = sensitive ? null : mediaUrl(hit.imageUrl);
  if (uri)
    return (
      <Image
        source={{ uri }}
        contentFit={hit.kind === K.EMOJI || hit.kind === K.STAMP_PACK ? "contain" : "cover"}
        style={{
          width: pixels,
          height: pixels,
          borderRadius: hit.kind === K.CHANNEL ? pixels / 2 : 12,
        }}
      />
    );
  const emoji = hit.kind === K.PLACE && extraText(extra, "emoji");
  if (emoji)
    return (
      <View
        style={{ width: pixels, height: pixels }}
        className="items-center justify-center rounded-xl bg-surface-2"
      >
        <Text className={line ? "text-lg" : "text-2xl"}>{emoji}</Text>
      </View>
    );
  return <KindTile kind={hit.kind} size={size} />;
}

/**
 * One result: its picture, title, what is known of its kind (`hitFacts`) and a snippet. As one of
 * the lines while typing (`line`) it says what kind it is instead, and has no snippet.
 */
export function HitRow({
  hit,
  line = false,
  onPress,
}: {
  hit: search.SearchHit;
  line?: boolean;
  onPress(): void;
}) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const owner = useIdentity({ user: hit.owner });
  const { t, i18n } = useTranslation("search");
  const words = { i18n, nameOf, handleOf };
  const extra = hitExtra(hit);
  const person = hit.kind === K.USER;
  const titled = person ? titledPerson(hit, owner?.name) : hit;
  const title = (
    <Segments
      segments={titled.titleSegments}
      fallback={titled.title}
      lines={line || person || hit.kind === K.CHANNEL ? 1 : 2}
      className="shrink text-base font-bold text-ink"
    />
  );
  const verified = person
    ? (owner?.verified ?? extraFlag(extra, "verified"))
    : hit.kind === K.CHANNEL && extraFlag(extra, "verified");
  const marks: ReactNode[] = [
    verified && <VerifiedMark key="verified" />,
    person && owner?.bot && <BotMark key="bot" />,
  ].filter(Boolean);
  const shown = { testID: `search-hit-${hit.id}`, onPress };
  if (line)
    return (
      <Line
        {...shown}
        leading={<Leading hit={hit} line />}
        title={title}
        badges={marks}
        note={hitLine(hit, words)}
      />
    );

  const facts = hitFacts(hit, words);
  // A note has no name of its own: who wrote it stands there, and what it says under that.
  const note = hit.kind === K.NOTE;
  const price = extraNumber(extra, "price") ?? 0;
  const trailing =
    hit.kind === K.STAMP_PACK ? (
      price > 0 ? (
        <Text className="text-xs font-black text-ink">{`🪙 ${formatCoins(BigInt(price))}`}</Text>
      ) : (
        <Chip tone="lime">{t("hit.free")}</Chip>
      )
    ) : undefined;
  const picture = (note || hit.kind === K.ANSWER) && mediaUrl(hit.imageUrl);
  return (
    <Row
      {...shown}
      leading={<Leading hit={hit} line={false} />}
      title={
        note ? (
          hit.owner ? (
            <UserName user={hit.owner} size="sm" link={false} />
          ) : (
            <Text numberOfLines={1} className="text-sm font-bold text-ink">
              {facts.find((fact) => fact.id === "author")?.text}
            </Text>
          )
        ) : (
          title
        )
      }
      badges={
        <>
          {marks}
          {hit.kind === K.LIVE || hit.kind === K.SPACE ? (
            <Mark live={isOnNow(hit)}>{isOnNow(hit) ? "LIVE" : t("hit.upcoming")}</Mark>
          ) : null}
          {extraFlag(extra, "official") && hit.kind === K.STAMP_PACK ? (
            <Mark>{t("hit.official")}</Mark>
          ) : null}
        </>
      }
      below={
        <>
          {hit.kind === K.THREAD && (
            <Text numberOfLines={1} className="text-xs font-bold text-brand-strong">
              {extraText(extra, "community_name") || extraText(extra, "community_handle")}
            </Text>
          )}
          <Facts facts={note ? facts.filter((fact) => fact.id !== "author") : facts} />
          {note && extraFlag(extra, "content_warning") && (
            <Facts facts={[{ id: "sensitive", text: t("hit.contentWarning") }]} />
          )}
          <Segments
            segments={hit.snippet.length || !note ? hit.snippet : hit.titleSegments}
            fallback={note ? hit.title : ""}
            lines={note ? 3 : 2}
            className={note ? "text-base text-ink" : "mt-0.5 text-sm text-ink-soft"}
          />
        </>
      }
      trailing={
        picture ? (
          <Image source={{ uri: picture }} style={{ width: 56, height: 56, borderRadius: 12 }} />
        ) : (
          trailing
        )
      }
    />
  );
}
