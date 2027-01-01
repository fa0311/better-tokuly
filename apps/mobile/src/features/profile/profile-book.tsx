import { identity } from "@tokuly/api";
import { hasProfileBook, profileLinkUrl } from "@tokuly/core/profile";
import { Image } from "expo-image";
import { BadgeCheck, ExternalLink, Music } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Card, Chip } from "#/components/card";
import { openLink } from "#/features/announcements/markdown";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { TextLinkCard } from "#/features/engagement/link-card";
import { LinksMiniAppCard, TextMiniAppCard } from "#/features/miniapps/card";
import { pictureUrl } from "#/lib/picture";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import type { ProfileSectionProps } from "#/seams/profile";

/** What leads to a page elsewhere, when its address is one the app follows. */
function Outward({
  url,
  children,
  className,
  testID,
}: {
  url: string;
  children: ReactNode;
  className?: string;
  testID?: string;
}) {
  const href = profileLinkUrl(url);
  if (!href)
    return (
      <View testID={testID} className={className}>
        {children}
      </View>
    );
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      onPress={() => openLink(href)}
      className={`active:opacity-70 ${className ?? ""}`}
    >
      {children}
    </Pressable>
  );
}

/** A song: its picture, title and artist. */
export function SongLine({
  song,
  lead,
}: {
  song: Pick<identity.PinnedSong, "title" | "artist" | "artworkUrl">;
  lead?: string;
}) {
  return (
    <View className="flex-row items-center gap-3">
      {song.artworkUrl ? (
        <Image
          source={{ uri: song.artworkUrl }}
          style={{ width: 56, height: 56, borderRadius: 12 }}
          contentFit="cover"
        />
      ) : (
        <View className="size-14 items-center justify-center rounded-xl bg-mint">
          <Music size={24} color={INK_ON_BRIGHT} />
        </View>
      )}
      <View className="min-w-0 flex-1">
        {lead && <Text className="text-xs font-black text-success">{lead}</Text>}
        <Text numberOfLines={1} className="font-black text-ink">
          {song.title}
        </Text>
        <Text numberOfLines={1} className="text-sm text-ink-soft">
          {song.artist}
        </Text>
      </View>
    </View>
  );
}

/**
 * The プロフ帳 as the viewer may see it, as on the web: what the server sends is already cut to
 * the viewer's audience, so this shows whatever is there.
 */
export function ProfileBook({ profile }: ProfileSectionProps) {
  const { t, i18n } = useTranslation("profileBook");
  const { colors } = useTheme();
  const withEmoji = useEmojiText();
  const { extras, birthday } = profile;
  if (!extras || !hasProfileBook(profile)) return null;
  const accent = extras.theme?.color || undefined;
  const facts: [label: string, value: string][] = [];
  if (extras.mbti) facts.push([t("about.mbti"), extras.mbti]);
  if (extras.bloodType)
    facts.push([t("about.bloodType"), t(`blood.${identity.BloodType[extras.bloodType]}`)]);
  if (extras.zodiac) facts.push([t("about.zodiac"), t(`zodiac.${identity.Zodiac[extras.zodiac]}`)]);
  if (birthday?.month) {
    const { year, month, day } = birthday;
    facts.push([
      t("view.birthday"),
      year ? t("view.birthdayFull", { year, month, day }) : t("view.birthdayDay", { month, day }),
    ]);
  }
  return (
    <View testID="profile-book-view" className="gap-4">
      {/* Drawn by hand: the book's heading, in the person's own colour. */}
      <Text
        accessibilityRole="header"
        className="px-1 text-lg font-black text-ink"
        style={accent ? { color: accent } : undefined}
      >
        📒 {t("title")}
      </Text>
      {facts.length > 0 && (
        <Card
          className="flex-row flex-wrap gap-y-3 p-4"
          style={accent ? { borderColor: accent } : undefined}
        >
          {facts.map(([label, value]) => (
            <View key={label} className="w-1/2">
              <Text className="text-xs font-bold text-ink-faint">{label}</Text>
              <Text className="font-black text-ink">{value}</Text>
            </View>
          ))}
        </Card>
      )}
      {extras.longBio !== "" && (
        <Card className="gap-2 p-4">
          <Text className="text-base leading-6 text-ink">{withEmoji(extras.longBio, 20)}</Text>
          <TextMiniAppCard
            text={extras.longBio}
            otherwise={<TextLinkCard text={extras.longBio} preview={extras.linkPreview} />}
          />
        </Card>
      )}
      {extras.oshi.length > 0 && (
        <View className="gap-2">
          <Heading level={4}>{t("oshi.title")}</Heading>
          <View className="flex-row flex-wrap gap-3">
            {extras.oshi.map((oshi) => (
              <Outward
                key={oshi.id}
                testID={`profile-oshi-${oshi.id}`}
                url={oshi.url}
                className="w-20 items-center gap-1"
              >
                <View className="size-12 items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-pink">
                  {oshi.image?.url ? (
                    <Image
                      source={{ uri: pictureUrl(oshi.image, 48) }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                    />
                  ) : (
                    <Text className="text-xl">{oshi.emoji || "💖"}</Text>
                  )}
                </View>
                <Text numberOfLines={1} className="text-sm font-black text-ink">
                  {oshi.name}
                </Text>
              </Outward>
            ))}
          </View>
        </View>
      )}
      {extras.tags.length > 0 && (
        <View accessibilityLabel={t("tags.title")} className="flex-row flex-wrap gap-1.5">
          {extras.tags.map((tag) => (
            <Chip key={`${tag.category}-${tag.name}`}>{`#${tag.name}`}</Chip>
          ))}
        </View>
      )}
      {extras.links.length > 0 && (
        <View>
          {extras.links.map((link) => (
            <Outward
              key={link.id}
              testID={`profile-link-${link.id}`}
              url={link.url}
              className="min-h-11 flex-row items-center gap-1.5"
            >
              <ExternalLink size={16} color={colors["word-brand"]} />
              <Text numberOfLines={1} className="shrink font-bold text-brand">
                {link.title}
              </Text>
              {link.verified && (
                <View accessibilityLabel={t("links.verified")} accessible>
                  <BadgeCheck size={16} color={colors["word-success"]} />
                </View>
              )}
            </Outward>
          ))}
          <LinksMiniAppCard urls={extras.links.map(({ url }) => url)} />
        </View>
      )}
      {extras.pinnedSong?.title ? (
        <Outward testID="profile-song" url={extras.pinnedSong.trackUrl}>
          <Card className="p-3">
            <SongLine song={extras.pinnedSong} lead={t("song.title")} />
          </Card>
        </Outward>
      ) : null}
      {extras.qaCards.map((card) => (
        <Card key={card.id} testID="profile-qa-card" className="gap-1 p-4">
          <Text className="text-xs font-black text-ink-soft">
            {i18n.language.startsWith("en") ? card.question?.en : card.question?.ja}
          </Text>
          <Text className="font-bold text-ink">{withEmoji(card.answer, 18)}</Text>
        </Card>
      ))}
    </View>
  );
}
