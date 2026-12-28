import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, create, type geo, media, toMillis } from "@tokuly/api";
import {
  dropEndsOn,
  dropOpeningsQuery,
  dropQuery,
  openDrop,
  seemsThere,
  takeBackDrop,
  whomKey,
} from "@tokuly/core/drops";
import { compactAge } from "@tokuly/core/format";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { Image } from "expo-image";
import { Flag, MapPin, PackageOpen, Trash2 } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { useOnline } from "#/components/offline-note";
import { LoadFailed, NotRead, Skeleton } from "#/components/page";
import { toast } from "#/components/toast";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { PhotoViewer } from "#/features/notes/media";
import { asAccount } from "#/features/session/as-account";
import { StampImage } from "#/features/stamps/stamp-image";
import { useNow } from "#/lib/clock";
import { errorMessage, notThere } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { dropClient } from "../data";
import { reportFreshFix } from "../fresh-fix";
import { useLocations } from "../locations-store";
import { PanelSection } from "../panel-parts";
import { useSharingState } from "../sharing";
import { GiftNote, OwnGift } from "./gift";

/** What the sheet of a drop says at its top: whose it is, where it lies, and since when. */
export function useDropHead(id: string | undefined): {
  title: string;
  subtitle: string;
  author?: common.UserSummary;
} {
  const { t, i18n } = useTranslation("map");
  const nameOf = useNameOf();
  const now = useNow();
  const online = useOnline();
  const { data: drop } = useQuery({
    ...dropQuery(dropClient, id ?? ""),
    enabled: id !== undefined,
  });
  // The line is there from the start: nothing under it moves when the answer comes.
  if (!drop) return { title: t("drops.any"), subtitle: "\u00a0" };
  const when = compactAge(i18n, toMillis(drop.placedAt), now);
  const place = drop.where?.placeName;
  return {
    title: drop.mine
      ? t("drops.mine")
      : drop.author
        ? t("drops.title", { name: nameOf({ user: drop.author }) })
        : t("drops.any"),
    subtitle: !online
      ? t("common:state.offline")
      : place
        ? t("drops.at", { place, when })
        : t("drops.left", { when }),
    author: drop.author,
  };
}

/**
 * A drop, as its reader has it and as the web's sheet: sealed, with how to open it; opened, with
 * what is in it and which of their friends opened it too; or their own, with who opened it. One that
 * is gone, or no longer theirs to see, closes.
 */
export function DropPanel({
  id,
  onSharing,
  onGone,
}: {
  id: string;
  /** To where this phone is told to share its position, or how to. */
  onSharing(): void;
  onGone(): void;
}) {
  const read = useQuery(dropQuery(dropClient, id));
  const gone = notThere(read.error) || read.data === null;
  useEffect(() => {
    if (!gone) return;
    say(MAP_ANSWERS, "drops.gone");
    onGone();
  }, [gone, onGone]);
  if (gone) return null;
  const drop = read.data;
  if (!drop)
    return <NotRead query={read} namespace="map" loading={<Skeleton className="h-36" />} />;
  return drop.content ? (
    <Opened drop={drop} content={drop.content} onGone={onGone} />
  ) : (
    <Sealed drop={drop} onSharing={onSharing} />
  );
}

/** What opening asks for and what it tells, then the way to do it, in one place whatever that is. */
function Sealed({ drop, onSharing }: { drop: geo.Drop; onSharing(): void }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const own = useLocations((state) => state.own);
  const sharing = useSharingState();
  const shares = sharing === "sharing" || sharing === "starting" || sharing === "undelivered";
  const there = shares && seemsThere(own, drop);
  const open = useMutation({
    mutationFn: () =>
      asAccount(async () => {
        await openDrop(queryClient, dropClient, drop.id, reportFreshFix);
        return true;
      }),
    onSuccess: (opened) => {
      if (opened) say(MAP_ANSWERS, "drops.opened");
    },
  });
  const refused = open.error && errorMessage(open.error, { namespace: "map" });
  const says = shares ? t(there ? "drops.here" : "drops.goThere") : t("drops.needLocation");
  return (
    <View testID="drop-sealed" className="items-center gap-1 pt-2">
      <Text allowFontScaling={false} accessibilityElementsHidden className="text-5xl">
        📦
      </Text>
      <Text className="text-base font-black text-ink">{t("drops.sealed")}</Text>
      <View className="min-h-10 justify-center">
        <Text
          testID="drop-says"
          accessibilityRole={refused ? "alert" : undefined}
          className="text-center text-sm font-bold text-ink-soft"
        >
          {refused || says}
        </Text>
      </View>
      <GiftNote drop={drop} />
      <View className="mt-1 h-12 w-full justify-center">
        {!shares ? (
          <Button
            testID="drop-to-sharing"
            block
            variant="secondary"
            icon={<MapPin size={20} color={colors.ink} />}
            onPress={onSharing}
          >
            {t("drops.toSharing")}
          </Button>
        ) : there ? (
          <Button
            testID="drop-open"
            block
            variant="lime"
            icon={<PackageOpen size={20} color={INK_ON_BRIGHT} />}
            loading={open.isPending}
            onPress={() => open.mutate()}
          >
            {t("drops.open")}
          </Button>
        ) : null}
      </View>
      <Text className="text-center text-xs font-bold text-ink-soft">
        {t("drops.tellsThem", { name: nameOf({ user: drop.author }) })}
      </Text>
      <Until drop={drop} />
    </View>
  );
}

function Opened({
  drop,
  content: { text, pictures, stamp },
  onGone,
}: {
  drop: geo.Drop;
  content: geo.DropContent;
  onGone(): void;
}) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const [shown, setShown] = useState<number>();
  const [reporting, setReporting] = useState(false);
  return (
    <View testID="drop-opened" className="gap-4 pt-1">
      <View className="gap-3">
        {drop.mine ? drop.gift && <OwnGift gift={drop.gift} /> : <GiftNote drop={drop} />}
        {text !== "" && <Text className="text-base font-bold text-ink">{text}</Text>}
        {pictures.length > 0 && (
          <View className="flex-row flex-wrap justify-between gap-y-2">
            {pictures.map((picture, index) => (
              <Pressable
                key={picture.assetId}
                testID={`drop-picture-${index}`}
                accessibilityRole="imagebutton"
                accessibilityLabel={t("drops.picture", { index: index + 1 })}
                onPress={() => setShown(index)}
                className="aspect-square w-[49%] overflow-hidden rounded-2xl bg-surface-2 active:opacity-80"
              >
                <Image
                  source={pictureUrl(picture, 180)}
                  contentFit="cover"
                  style={{ width: "100%", height: "100%" }}
                />
              </Pressable>
            ))}
          </View>
        )}
        {stamp && <StampImage stamp={stamp} size={112} />}
      </View>
      <Openers drop={drop} />
      <View className="items-center gap-2">
        {drop.mine && (
          <Text className="text-xs font-bold text-ink-soft">
            {t("drops.for", { whom: t(`audience:who.${whomKey(drop)}.label`) })}
          </Text>
        )}
        <Until drop={drop} />
        {drop.mine ? (
          <DeleteDrop drop={drop} onGone={onGone} />
        ) : (
          <Button
            testID="drop-report"
            size="sm"
            variant="ghost"
            icon={<Flag size={16} color={colors["ink-soft"]} />}
            onPress={() => setReporting(true)}
          >
            {t("engagement:report.title")}
          </Button>
        )}
      </View>
      <PhotoViewer
        attachments={pictures.map(asAttachment)}
        index={shown}
        mine={drop.mine}
        // Left for the ones who came here: it is not saved or sent on from the viewer.
        said={() => undefined}
        onClose={() => setShown(undefined)}
      />
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.DROP, id: drop.id } : null}
        onClose={() => setReporting(false)}
      />
    </View>
  );
}

/** A picture as the viewer of photos takes one. */
const asAttachment = (image: common.Image) =>
  create(media.AttachmentSchema, { assetId: image.assetId, kind: media.AssetKind.IMAGE, image });

/** Who opened it: everybody to its author, to an opener those of their friends who did. */
function Openers({ drop }: { drop: geo.Drop }) {
  const { t, i18n } = useTranslation("map");
  const now = useNow();
  const read = useInfiniteQuery(dropOpeningsQuery(dropClient, drop.id));
  const openings = read.data?.pages.flatMap((page) => page.openings) ?? [];
  let list: ReactNode;
  if (read.isPending) list = <Skeleton className="h-14" />;
  else if (read.isLoadingError)
    list = (
      <LoadFailed compact error={read.error} retry={() => void read.refetch()} namespace="map" />
    );
  else if (openings.length === 0)
    list = (
      <View className="min-h-14 flex-row items-center gap-3 rounded-2xl bg-surface-2 px-4 py-2">
        <Text allowFontScaling={false} className="text-2xl">
          👀
        </Text>
        <Text className="min-w-0 flex-1 text-sm font-black text-ink">
          {t(drop.mine ? "drops.nobodyYet" : "drops.noFriendYet")}
        </Text>
      </View>
    );
  else
    list = openings.map(({ user, openedAt }) =>
      user ? (
        <UserRow key={user.id} user={user} size="sm">
          <Text className="text-xs font-bold text-ink-soft">
            {compactAge(i18n, toMillis(openedAt), now)}
          </Text>
        </UserRow>
      ) : null,
    );
  return (
    <PanelSection title={t(drop.mine ? "drops.openers" : "drops.friendsToo")}>
      <View testID="drop-openers">{list}</View>
      <LoadMore query={read} button />
    </PanelSection>
  );
}

function Until({ drop }: { drop: geo.Drop }) {
  const { t, i18n } = useTranslation("map");
  return (
    <Text className="text-center text-xs font-bold text-ink-soft">
      {t("drops.until", { date: dropEndsOn(i18n.language, drop) })}
    </Text>
  );
}

function DeleteDrop({ drop, onGone }: { drop: geo.Drop; onGone(): void }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: () =>
      asAccount(async () => {
        await takeBackDrop(queryClient, dropClient, drop);
        return true;
      }),
    onSuccess: (removed) => {
      if (!removed) return;
      say(MAP_ANSWERS, "drops.deleted");
      onGone();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  return (
    <Button
      testID="drop-delete"
      size="sm"
      variant="ghost"
      icon={<Trash2 size={16} color={colors.danger} />}
      loading={remove.isPending}
      onPress={() =>
        void confirm({
          title: t("drops.deleteTitle"),
          description: t(drop.gift ? "drops.gift.deleteBody" : "drops.deleteBody"),
          confirmLabel: t("drops.delete"),
          danger: true,
          onConfirm: () => remove.mutate(),
        })
      }
    >
      {t("drops.delete")}
    </Button>
  );
}
