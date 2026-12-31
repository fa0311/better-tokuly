import { useQueryClient } from "@tanstack/react-query";
import { common, stamp } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { FillsDown, Held } from "#/components/held";
import { UserFace, UserName } from "#/components/identity";
import { Gone, NotRead, notRead } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { toast } from "#/components/toast";
import { CommentThread } from "#/features/comments";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { NS, setInstalled, useCreatorPreview, usePack } from "./data";
import { creatorHref, openCreator, PackCover, PackShelf, PriceTag } from "./parts";
import { StampGrid } from "./picker";
import { PurchaseSheet } from "./purchase";
import { StampSheet } from "./stamp-sheet";

/**
 * A pack, its stamps and, once published, its comments. A stamp tapped opens large, with
 * its favourite mark. A free pack (or one already bought) is added to the
 * picker or taken out here; a paid one is bought with the coins already held
 * (`PurchaseSheet`).
 */
export function PackScreen({ packId }: { packId: string }) {
  const { t } = useTranslation(NS);
  const pack = usePack(packId);
  const [opened, setOpened] = useState<stamp.Stamp>();
  const toStore = (
    <Button size="sm" onPress={() => router.replace("/stamps")}>
      {t("pack.toStore")}
    </Button>
  );
  if (notRead(pack)) return <NotRead query={pack} gone={toStore} />;
  if (!pack.data) return <Gone action={toStore} />;
  const { summary, description, stamps } = pack.data;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="stamp-pack">
      <StampGrid
        stamps={stamps.filter((item) => item.stampRef)}
        onPress={(_ref, item) => setOpened(item)}
        header={
          summary && <Header pack={summary} description={description} empty={stamps.length === 0} />
        }
        footer={
          summary && (
            <View className="gap-6 pt-4">
              <FillsDown>
                <MoreByCreator pack={summary} />
                {summary.status === stamp.PackStatus.PUBLISHED && (
                  <CommentThread
                    subject={{ type: common.SubjectType.STAMP_PACK, id: summary.id }}
                  />
                )}
              </FillsDown>
            </View>
          )
        }
      />
      {opened?.stampRef && (
        <StampSheet
          stamp={opened.stampRef}
          item={opened}
          inPack
          onClose={() => setOpened(undefined)}
        />
      )}
    </SafeAreaView>
  );
}

function Header({
  pack,
  description,
  empty,
}: {
  pack: stamp.PackSummary;
  description: string;
  empty: boolean;
}) {
  const { t } = useTranslation(NS);
  return (
    <View className="gap-3 px-1 pb-3">
      <View className="flex-row gap-4">
        <PackCover pack={pack} size={112} />
        <View className="min-w-0 flex-1 justify-center gap-1">
          <Text className="text-xl font-black text-ink">{pack.name}</Text>
          <Maker pack={pack} />
          <Text className="text-xs text-ink-faint">
            {t("stampCount", { count: pack.stampCount })}
            {pack.animated ? ` · ${t("animated")}` : ""}
          </Text>
          <PriceTag pack={pack} />
        </View>
      </View>
      {description !== "" && <Text className="text-sm leading-5 text-ink">{description}</Text>}
      <PackAction pack={pack} />
      {empty && <Text className="py-6 text-center text-ink-soft">{t("pack.noStamps")}</Text>}
    </View>
  );
}

/** Who made the pack: a creator leads to everything they sell. */
function Maker({ pack }: { pack: stamp.PackSummary }) {
  const { t } = useTranslation(NS);
  const creator = pack.creator;
  if (pack.official || !creator || creator.deleted)
    return (
      <Text className="text-sm text-ink-soft">
        {pack.official ? t("official") : t("deletedCreator")}
      </Text>
    );
  return (
    <Pressable
      testID="pack-creator"
      accessibilityRole="link"
      hitSlop={8}
      onPress={() => openCreator(creator.id)}
      className="flex-row items-center gap-1.5 self-start"
    >
      <UserFace user={creator} size="xs" link={false} />
      <UserName user={creator} size="sm" link={false} className="font-bold text-ink-soft" />
    </Pressable>
  );
}

/** A few more packs of the same creator, and the way to all of them. */
function MoreByCreator({ pack }: { pack: stamp.PackSummary }) {
  const { t } = useTranslation(NS);
  const creatorId = pack.official || pack.creator?.deleted ? "" : (pack.creator?.id ?? "");
  // Unread is quiet: the way to the creator's packs is over it too.
  const { data, isLoading } = useCreatorPreview(creatorId);
  if (isLoading) return <Held />;
  return (
    <PackShelf
      title={t("pack.moreByCreator")}
      packs={data?.packs.filter((other) => other.id !== pack.id).slice(0, 6) ?? []}
      all={creatorHref(creatorId)}
    />
  );
}

/** Add, take out, or buy with coins: what the viewer can do with the pack. */
function PackAction({ pack }: { pack: stamp.PackSummary }) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  // Each opening is a confirmation of its own, at the price shown then.
  const [buying, setBuying] = useState({ open: false, times: 0 });
  const viewer = pack.viewer;
  if (!viewer) return null;
  if (viewer.canManage)
    return (
      <Button
        testID="pack-studio"
        variant="ghost"
        block
        onPress={() => router.push(`/stamps/studio/${pack.shortId || pack.id}` as never)}
      >
        {t("pack.editInStudio")}
      </Button>
    );

  const change = async (installed: boolean) => {
    setBusy(true);
    try {
      if (await setInstalled(queryClient, pack.id, installed))
        say(STAMPS_ANSWERS, installed ? "toast.installed" : "toast.uninstalled");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    } finally {
      setBusy(false);
    }
  };

  // Its line is there before the pack is added: what is under it stays.
  const hint = (
    <Text className="h-4 text-center text-xs text-ink-soft">
      {viewer.owned ? t("pack.ownedHint") : viewer.installed ? t("pack.installedHint") : ""}
    </Text>
  );
  if (viewer.installed)
    return (
      <View className="gap-1.5">
        <Button
          testID="pack-uninstall"
          variant="ghost"
          block
          loading={busy}
          onPress={() => void change(false)}
        >
          {t("pack.uninstall")}
        </Button>
        {hint}
      </View>
    );
  if (pack.price === 0 || viewer.owned)
    return (
      <View className="gap-1.5">
        <Button testID="pack-install" block loading={busy} onPress={() => void change(true)}>
          {viewer.owned ? t("pack.reinstall") : t("pack.installFree")}
        </Button>
        {hint}
      </View>
    );
  return (
    <View className="gap-1.5">
      <Button
        testID="pack-buy"
        block
        onPress={() => setBuying(({ times }) => ({ open: true, times: times + 1 }))}
      >
        {t("pack.buy", {
          count: Number(pack.price),
          price: formatNumber(i18n.language, pack.price),
        })}
      </Button>
      <PurchaseSheet
        key={buying.times}
        pack={pack}
        open={buying.open}
        onOpenChange={(open) => setBuying((now) => ({ ...now, open }))}
      />
      {hint}
    </View>
  );
}
