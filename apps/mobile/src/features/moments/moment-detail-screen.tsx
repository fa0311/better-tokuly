import { type common, toMillis } from "@tokuly/api";
import { latenessText } from "@tokuly/core/moments";
import { formatterLocale } from "@tokuly/i18n/language";
import { Image } from "expo-image";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { Flag, MapPin } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Platform, Pressable, Text, useWindowDimensions, View } from "react-native";
import { Button } from "#/components/button";
import { nameOf, UserFace, UserName } from "#/components/identity";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { MomentReportSheet } from "./actions";
import { useMoment, useMomentToday } from "./data";
import { MomentReactionPicker, MomentReactionStrip } from "./reactions";
import { MomentReactionsSheet } from "./reactions-list";

export function MomentDetailScreen() {
  const { momentId } = useLocalSearchParams<{ momentId: string }>();
  const { t, i18n } = useTranslation("moments");
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [reporting, setReporting] = useState(false);
  const [reactionsVisible, setReactionsVisible] = useState(false);
  const query = useMoment(momentId);
  const today = useMomentToday();
  const moment = query.data;
  const waitingForUnlockCheck =
    Boolean(moment && !moment.locked && !moment.mine) && today.data?.unlocked !== true;
  const authorName = nameOf({ user: moment?.author });
  const detailTitle =
    moment && !moment.locked && authorName
      ? t("card.by", { name: authorName })
      : t("today.friends");

  useEffect(() => {
    navigation.setOptions({ title: detailTitle });
  }, [detailTitle, navigation]);

  if ((query.isPending && !moment) || (waitingForUnlockCheck && !today.isError)) {
    return (
      <Page testID="moment-detail">
        <Spinner />
      </Page>
    );
  }
  if ((query.isError && !moment) || (waitingForUnlockCheck && today.isError)) {
    return (
      <Page testID="moment-detail">
        <LoadFailed
          error={query.error ?? today.error}
          retry={() => {
            void query.refetch();
            void today.refetch();
          }}
        />
      </Page>
    );
  }
  if (!moment || moment.locked) {
    return (
      <Page testID="moment-detail">
        <EmptyState emoji="🔒" title={t("locked.title")} />
        <Button variant="secondary" onPress={() => router.push("/moments")}>
          {t("locked.action")}
        </Button>
      </Page>
    );
  }

  const posted = moment.postedAt
    ? new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(toMillis(moment.postedAt)))
    : undefined;
  const location = moment.where?.point;

  return (
    <Page testID="moment-detail">
      <View className="flex-row items-center gap-3 rounded-card bg-surface p-4">
        <UserFace user={moment.author} size="lg" />
        <View className="min-w-0 flex-1 gap-1">
          {moment.author ? (
            <UserName user={moment.author} size="lg" />
          ) : (
            <Text numberOfLines={1} className="text-lg font-black text-ink">
              {t("friends.someone")}
            </Text>
          )}
          {posted && <Text className="text-xs text-ink-soft">{posted}</Text>}
          <Text className="text-xs font-bold text-brand">
            {latenessText(i18n, moment.lateSeconds)}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-3">
        <MomentPhoto image={moment.back} alt={t("card.back")} />
        <MomentPhoto image={moment.front} alt={t("card.front")} />
      </View>

      {moment.caption ? (
        <View className="rounded-card bg-surface p-4">
          <Text className="text-base leading-6 text-ink">{moment.caption}</Text>
        </View>
      ) : null}

      <MomentReactionStrip moment={moment} onPress={() => setReactionsVisible(true)} />
      {!moment.mine && <MomentReactionPicker moment={moment} />}
      <MomentReactionsSheet
        moment={moment}
        visible={reactionsVisible}
        onClose={() => setReactionsVisible(false)}
      />

      {moment.retakes > 0 ? (
        <Text className="text-xs text-ink-faint">
          {t("card.retakes", { count: moment.retakes })}
        </Text>
      ) : null}

      {location && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            const { lat, lng } = location;
            const url =
              Platform.OS === "android"
                ? `geo:${lat},${lng}?q=${lat},${lng}`
                : `https://maps.apple.com/?ll=${lat},${lng}`;
            void Linking.openURL(url).catch(() => {});
          }}
          className="flex-row items-center gap-3 rounded-card bg-surface p-4 active:bg-surface-2"
        >
          <MapPin size={20} color={colors.brand} />
          <Text className="flex-1 text-sm font-bold text-ink">{t("card.place")}</Text>
        </Pressable>
      )}

      {!moment.mine && (
        <Button
          variant="secondary"
          icon={<Flag size={16} color={colors.brand} />}
          onPress={() => setReporting(true)}
        >
          {t("card.report")}
        </Button>
      )}
      <MomentReportSheet
        momentId={reporting && !moment.mine ? moment.id : null}
        onClose={() => setReporting(false)}
      />
    </Page>
  );
}

function MomentPhoto({ image, alt }: { image?: common.Image; alt: string }) {
  // Two side by side, a little taller than wide.
  const url = pictureUrl(image, useWindowDimensions().width / 1.5);
  return (
    <View className="aspect-[3/4] flex-1 items-center justify-center overflow-hidden rounded-card bg-surface">
      {url ? (
        <Image
          accessibilityLabel={alt}
          source={{ uri: url }}
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      ) : (
        <Text className="text-xs text-ink-faint">{alt}</Text>
      )}
    </View>
  );
}
