import { useQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { happenedAt, happenedQuery, type Spot } from "@tokuly/core/happenings";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Heading } from "#/components/block";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { api } from "#/lib/api";
import { useNow } from "#/lib/clock";
import type { OpensOnMap } from "../happenings/open";
import { HappeningLines } from "../happenings/row";
import { useStanding } from "../happenings/standing";

const happeningClient = () => api().service(feed.HappeningService);

/**
 * What happened here: the viewer's friends' things and their own, as the server's list gives them
 * to this viewer (`@tokuly/core/happenings`). Nothing else says anything here, not even a number.
 */
export function HappenedHere({ spot, ...opens }: { spot: Spot } & OpensOnMap) {
  const { t } = useTranslation("map");
  const standing = useStanding();
  const now = useNow();
  const read = useQuery(happenedQuery(happeningClient, spot));
  const things = happenedAt(spot, read.data ?? [], standing, now);
  return (
    <View className="gap-1.5">
      <Heading level={4}>{t("actions.happened")}</Heading>
      <View testID="happened-here" className="gap-1">
        {read.isPending ? (
          <Spinner />
        ) : read.isError && !read.data ? (
          <LoadFailed error={read.error} retry={() => void read.refetch()} namespace="map" />
        ) : things.length === 0 ? (
          <EmptyState compact emoji="🍃" title={t("spot.quiet")} body={t("spot.quietBody")} />
        ) : (
          <HappeningLines things={things} {...opens} />
        )}
      </View>
    </View>
  );
}
