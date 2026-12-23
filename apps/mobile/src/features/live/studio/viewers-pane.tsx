import { type common, live } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { CHAT_ROLE_KEYS, mayRestrictViewer } from "@tokuly/core/live";
import { Timer } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Text } from "react-native";
import { IconButton } from "#/components/icon-button";
import { nameOf, UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { useViewers } from "../data";
import { RestrictSheet } from "../restrict-sheet";

/** Who is watching the stream right now, for whoever moderates it: they are there only while it is on air. */
export function ViewersPane({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("live");
  const status = stream.summary?.status;
  if (status === live.StreamStatus.LIVE) return <Viewers stream={stream} />;
  const ended = status === live.StreamStatus.ENDED;
  return (
    <EmptyState
      emoji="👀"
      title={t(ended ? "viewersList.endedTitle" : "viewersList.notYetTitle")}
    />
  );
}

function Viewers({ stream }: { stream: live.Stream }) {
  const { t, i18n } = useTranslation("live");
  const ink = useTheme().colors["ink-soft"];
  const selfId = useMe()?.user?.id;
  const [restricting, setRestricting] = useState<common.UserSummary | null>(null);
  const query = useViewers(stream.summary?.id ?? "");
  const first = query.data?.pages[0];
  const viewers = query.data?.pages.flatMap((page) => page.viewers) ?? [];
  const count = (value: bigint) => compactCount(Number(value), i18n.language);
  return (
    <>
      <FlatList
        testID="viewers"
        data={viewers}
        keyExtractor={(viewer, index) => viewer.user?.id ?? `${index}`}
        onEndReached={() => loadMore(query)}
        ListHeaderComponent={
          first && (
            // Everyone counted, guests too; the rows are the signed-in ones, a page at a time.
            <Text testID="viewers-total" className="px-4 py-2 text-sm font-bold text-ink-soft">
              {t("viewersList.total", {
                formatted: count(first.viewerCount),
                signedIn: count(first.signedInCount),
              })}
            </Text>
          )
        }
        ListEmptyComponent={
          query.isPending ? (
            <Spinner />
          ) : query.isLoadingError ? (
            <LoadFailed
              testID="viewers-error"
              error={query.error}
              namespace="live"
              retry={() => void query.refetch()}
            />
          ) : (
            <EmptyState
              emoji="👀"
              title={t("viewersList.emptyTitle")}
              body={t("viewersList.emptyBody")}
            />
          )
        }
        ListFooterComponent={<LoadMore query={query} />}
        renderItem={({ item }) => {
          const { user } = item;
          if (!user) return null;
          const role = CHAT_ROLE_KEYS[item.role];
          return (
            <UserRow user={user} detail={role && t(`chatRole.${role}`)}>
              {mayRestrictViewer(item, stream.viewer, selfId) && (
                <IconButton
                  testID={`viewer-restrict-${user.handle}`}
                  icon={<Timer size={18} color={ink} />}
                  label={t("moderation.restrictUser", { name: nameOf({ user }) })}
                  onPress={() => setRestricting(user)}
                />
              )}
            </UserRow>
          );
        }}
      />
      {restricting && (
        <RestrictSheet
          channelId={stream.summary?.channel?.id ?? ""}
          user={restricting}
          onClose={() => setRestricting(null)}
        />
      )}
    </>
  );
}
