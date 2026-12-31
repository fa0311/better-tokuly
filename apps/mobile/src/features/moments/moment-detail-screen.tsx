import { type common, create, media, type moments, toMillis } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { wherePath } from "@tokuly/core/map";
import { latenessText } from "@tokuly/core/moments";
import { Image } from "expo-image";
import { type Href, router, useLocalSearchParams, useNavigation } from "expo-router";
import { MapPin } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { EmptyState, Gone, NotRead, notRead, Page, Spinner } from "#/components/page";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { usePostActions } from "#/features/engagement/post-actions";
import { MediaViewer } from "#/features/media/viewer";
import { useLayout } from "#/lib/layout";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { useMoment, useMomentToday } from "./data";
import { MomentReactionPicker, MomentReactionStrip, STRIP_FACE } from "./reactions";
import { MomentReactionsSheet } from "./reactions-list";

export function MomentDetailScreen() {
  const nameOf = useNameOf();
  const { momentId } = useLocalSearchParams<{ momentId: string }>();
  const { t, i18n } = useTranslation("moments");
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [reactionsVisible, setReactionsVisible] = useState(false);
  const [viewing, setViewing] = useState<number>();
  const query = useMoment(momentId);
  const today = useMomentToday();
  const moment = query.data;
  const waitingForUnlockCheck =
    Boolean(moment && !moment.locked && !moment.mine) && today.data?.unlocked !== true;
  const authorName = nameOf({ user: moment?.author });
  const detailTitle = moment?.mine
    ? t("card.mine")
    : moment && !moment.locked && authorName
      ? t("card.by", { name: authorName })
      : t("today.friends");

  useEffect(() => {
    navigation.setOptions({ title: detailTitle });
  }, [detailTitle, navigation]);

  const onward = <Button onPress={() => router.replace("/moments")}>{t("toMoments")}</Button>;
  if (notRead(query)) {
    return (
      <Page testID="moment-detail">
        <NotRead query={query} namespace="moments" gone={onward} />
      </Page>
    );
  }
  if (!moment) {
    return (
      <Page testID="moment-detail">
        <Gone action={onward} />
      </Page>
    );
  }
  if (waitingForUnlockCheck) {
    return (
      <Page testID="moment-detail">
        {today.isError ? <NotRead query={today} loading={null} /> : <Spinner />}
      </Page>
    );
  }
  if (moment.locked) {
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
    ? formatDate(i18n.language, toMillis(moment.postedAt), "dateTime")
    : undefined;
  const location = moment.where?.point;
  const photos = [
    { image: moment.back, alt: t("card.back") },
    { image: moment.front, alt: t("card.front") },
  ];
  const seen = photos.filter(({ image }) => image?.url);

  return (
    <Page testID="moment-detail">
      {/* Drawn by hand: who took it, large, over the moment itself. */}
      <View className="flex-row items-center gap-3 rounded-card bg-surface p-4">
        <UserFace user={moment.author} size="lg" />
        <View className="min-w-0 flex-1 gap-1">
          {moment.author ? (
            <UserName user={moment.author} size="lg" />
          ) : (
            <Heading oneLine>{t("friends.someone")}</Heading>
          )}
          {posted && <Text className="text-xs text-ink-soft">{posted}</Text>}
          <Text className="text-xs font-bold text-brand">
            {latenessText(i18n, moment.lateSeconds)}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-3">
        {photos.map((photo) => (
          <MomentPhoto key={photo.alt} {...photo} onOpen={() => setViewing(seen.indexOf(photo))} />
        ))}
      </View>
      <MediaViewer
        attachments={seen.map(({ image }) =>
          create(media.AttachmentSchema, {
            assetId: image?.assetId,
            kind: media.AssetKind.IMAGE,
            status: media.AssetStatus.READY,
            url: image?.url,
            image,
          }),
        )}
        index={viewing}
        mine={moment.mine}
        said={() => ({ from: "moment", mine: moment.mine })}
        onClose={() => setViewing(undefined)}
      />

      {moment.caption ? (
        <View className="rounded-card bg-surface p-4">
          <Text className="text-base leading-6 text-ink">{moment.caption}</Text>
        </View>
      ) : null}

      {/* The faces have their room before the first one is there: the picker below stays. */}
      {!moment.locked && (
        <View style={{ minHeight: STRIP_FACE }}>
          <MomentReactionStrip moment={moment} onPress={() => setReactionsVisible(true)} />
        </View>
      )}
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
          testID="moment-place"
          accessibilityRole="link"
          onPress={() =>
            router.push(wherePath({ placeId: moment.where?.placeId, location }) as Href)
          }
          className="flex-row items-center gap-3 rounded-card bg-surface p-4 active:bg-surface-2"
        >
          <MapPin size={20} color={colors.brand} />
          <Text className="flex-1 text-sm font-bold text-ink">{t("card.place")}</Text>
        </Pressable>
      )}

      <MomentActions moment={moment} />
    </Page>
  );
}

/** What else can be done with it: answering its author, passing it on, seeing it on the map; as the web's. */
function MomentActions({ moment }: { moment: moments.Moment }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("moments");
  const { offers, runs, sheets } = usePostActions(
    {
      post: { kind: "moment", id: moment.id },
      author: moment.author,
      title: moment.caption,
      whereId: moment.where?.id,
      locked: moment.locked,
    },
    "page",
  );
  return (
    <>
      <ActionTiles
        offers={offers}
        about={
          moment.mine ? t("card.mine") : t("card.by", { name: nameOf({ user: moment.author }) })
        }
        runs={runs}
      />
      {sheets}
    </>
  );
}

function MomentPhoto({
  image,
  alt,
  onOpen,
}: {
  image?: common.Image;
  alt: string;
  onOpen(): void;
}) {
  // Two side by side, a little taller than wide.
  const url = pictureUrl(image, useLayout().width / 1.5);
  return (
    <Pressable
      accessibilityRole="imagebutton"
      accessibilityLabel={alt}
      disabled={!url}
      onPress={onOpen}
      className="aspect-[3/4] flex-1 items-center justify-center overflow-hidden rounded-card bg-surface"
    >
      {url ? (
        <Image source={{ uri: url }} contentFit="cover" style={{ width: "100%", height: "100%" }} />
      ) : (
        <Text className="text-xs text-ink-faint">{alt}</Text>
      )}
    </Pressable>
  );
}
