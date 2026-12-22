import { useQueryClient } from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import {
  keptFromStore,
  PACK_FILTERS,
  type PackFilter,
  type PackListing,
  stampKeys,
} from "@tokuly/core/stamps";
import { router } from "expo-router";
import { BadgeCheck, ChevronRight, Plus, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { StatTile, StatTiles } from "#/components/charts";
import { ChoiceChips } from "#/components/choice-chips";
import { LoadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Page, Skeleton } from "#/components/page";
import { toast } from "#/components/toast";
import { hrefOf } from "#/features/navigation/destinations";
import { useMe } from "#/features/session/store";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { NS } from "../data";
import { PackCover } from "../parts";
import { useCreatorProfile, useMyPacks, useStudioWrite } from "./data";
import { PackForm } from "./pack-form";
import { coins, StatusChip } from "./parts";

const FILTERS = Object.keys(PACK_FILTERS) as PackFilter[];

const openPack = (pack: stamp.PackSummary) =>
  router.push(`/stamps/studio/${pack.shortId || pack.id}` as never);

/** `/stamps/studio`: how the creator is doing, their packs in every state, and the way to a new one. */
export function StampStudioScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const admin = useMe()?.roles.includes("admin") ?? false;
  const [scope, setScope] = useState<"mine" | "official">("mine");
  const [filter, setFilter] = useState<PackFilter>("all");
  const [creating, setCreating] = useState(false);
  const write = useStudioWrite();
  const official = admin && scope === "official";
  const profile = useCreatorProfile();

  const create = async (listing: PackListing) => {
    const answer = await write((account) =>
      account.api.service(stamp.StampStudioService).createPack({ ...listing, official }),
    );
    if (!answer) return;
    // The library too: the draft is in its maker's picker at once.
    void queryClient.invalidateQueries({ queryKey: stampKeys.all });
    toast.success(t("toast.packCreated"));
    if (answer.pack?.summary) openPack(answer.pack.summary);
  };

  return (
    <Page
      testID="stamp-studio"
      refresh={() => queryClient.refetchQueries({ queryKey: stampKeys.studio, type: "active" })}
    >
      {profile.isPending ? (
        <Skeleton className="h-64 w-full" />
      ) : profile.data ? (
        <CreatorCard profile={profile.data} />
      ) : (
        <LoadFailed
          compact
          testID="creator-error"
          error={profile.error}
          namespace={NS}
          retry={() => void profile.refetch()}
        />
      )}
      <View className="gap-3">
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text accessibilityRole="header" className="shrink px-1 text-lg font-black text-ink">
            {official ? t("studio.officialPacks") : t("studio.packs")}
          </Text>
          <Button
            testID="studio-new-pack"
            size="sm"
            icon={<Plus size={16} color={colors["on-brand"]} />}
            onPress={() => setCreating(true)}
          >
            {t("studio.newPack")}
          </Button>
        </View>
        {admin && (
          <ChoiceChips
            testID="studio-scope"
            label={t("studio.packs")}
            value={scope}
            onChange={setScope}
            options={[
              { value: "mine", label: t("studio.scope.mine") },
              { value: "official", label: t("studio.scope.official") },
            ]}
          />
        )}
        <ChoiceChips
          testID="studio-filter"
          label={t("studio.pack.status")}
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((value) => ({ value, label: t(`studio.filters.${value}`) }))}
        />
        <Packs filter={filter} official={official} />
      </View>
      {creating && (
        <PackForm
          title={official ? t("studio.newOfficialPack") : t("studio.newPack")}
          submitLabel={t("studio.create")}
          limits={profile.data}
          official={official}
          onSubmit={create}
          onClose={() => setCreating(false)}
        />
      )}
    </Page>
  );
}

function Packs({ filter, official }: { filter: PackFilter; official: boolean }) {
  const { t } = useTranslation(NS);
  const query = useMyPacks(filter, official);
  if (query.isPending)
    return (
      <View className="gap-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </View>
    );
  if (query.isLoadingError)
    return (
      <LoadFailed
        compact
        testID="studio-packs-error"
        error={query.error}
        namespace={NS}
        retry={() => void query.refetch()}
      />
    );
  const packs = query.data?.pages.flatMap((page) => page.packs) ?? [];
  if (packs.length === 0)
    return filter === "all" ? (
      <EmptyState emoji="🎨" title={t("studio.empty")} body={t("studio.emptyBody")} />
    ) : (
      <EmptyState emoji="🫙" title={t("studio.emptyFilter")} />
    );
  return (
    <>
      {packs.map((pack) => (
        <PackCard key={pack.id} pack={pack} />
      ))}
      <LoadMore button testID="studio-packs-more" query={query} />
    </>
  );
}

function PackCard({ pack }: { pack: stamp.PackSummary }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const count = (value: bigint) => compactCount(Number(value), i18n.language);
  return (
    <Pressable
      testID={`studio-pack-${pack.shortId || pack.id}`}
      accessibilityRole="button"
      onPress={() => openPack(pack)}
      className="active:opacity-70"
    >
      <Card className="flex-row items-center gap-3 p-3">
        <PackCover pack={pack} size={64} />
        <View className="min-w-0 flex-1 gap-1">
          <Text numberOfLines={1} className="font-black text-ink">
            {pack.name}
          </Text>
          <View className="flex-row flex-wrap items-center gap-1.5">
            <StatusChip status={pack.status} />
            <Text className="text-xs font-bold text-ink-soft">
              {t("stampCount", { count: pack.stampCount })}
            </Text>
            {pack.price > 0 && (
              <Text className="text-xs font-black text-ink">{coins(pack.price)}</Text>
            )}
          </View>
          {pack.status === stamp.PackStatus.PUBLISHED && (
            <Text className="text-xs text-ink-soft">
              {t("studio.packNumbers", {
                installs: count(pack.installCount),
                sends: count(pack.sendCount),
              })}
            </Text>
          )}
        </View>
        <ChevronRight size={20} color={colors["ink-faint"]} />
      </Card>
    </Pressable>
  );
}

/** Whether packs are reviewed first, and the creator's figures over all their packs. */
function CreatorCard({ profile }: { profile: stamp.CreatorProfile }) {
  const { t, i18n } = useTranslation(NS);
  const count = (value: bigint) => compactCount(Number(value), i18n.language);
  const kept = keptFromStore(useMe());
  const Icon = profile.trusted ? BadgeCheck : ShieldCheck;
  return (
    <Card className="gap-4 p-4">
      <View className="flex-row items-center gap-3">
        <View
          className={`size-12 items-center justify-center rounded-2xl border-2 border-ink ${profile.trusted ? "bg-lime" : "bg-sun"}`}
        >
          <Icon size={24} color={INK_ON_BRIGHT} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="font-black text-ink">
            {t(profile.trusted ? "studio.trusted" : "studio.reviewed")}
          </Text>
          <Text className="text-sm leading-snug text-ink-soft">
            {t(
              kept
                ? "studio.keptFromStore"
                : profile.trusted
                  ? "studio.trustedHint"
                  : "studio.reviewedHint",
            )}
          </Text>
        </View>
      </View>
      <StatTiles>
        <StatTile
          testID="creator-packs"
          label={t("studio.figures.packs")}
          value={`${profile.packCount} / ${profile.maxPacks}`}
          detail={t("studio.figures.published", { count: profile.publishedPackCount })}
        />
        <StatTile label={t("stats.installs")} value={count(profile.installCount)} />
        <StatTile label={t("stats.sends")} value={count(profile.sendCount)} />
        <StatTile label={t("stats.sales")} value={count(profile.saleCount)} />
        <StatTile
          testID="creator-earnings"
          label={t("stats.earnings")}
          value={coins(profile.earnings)}
          detail={t("studio.figures.fee", { fee: profile.feePercent })}
        />
      </StatTiles>
      {profile.earnings > 0n && (
        <Pressable
          testID="creator-to-earnings"
          accessibilityRole="link"
          hitSlop={10}
          onPress={() => router.push(hrefOf("/wallet/earnings") as never)}
          className="self-start"
        >
          <Text className="text-sm font-bold text-brand">{t("studio.toEarnings")} ›</Text>
        </Pressable>
      )}
    </Card>
  );
}
