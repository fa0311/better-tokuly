import { FlashList } from "@shopify/flash-list";
import { type common, live } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { CHAT_ROLE_KEYS, mayRestrict, viewersOf } from "@tokuly/core/live";
import { Timer } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { useViewers } from "./data";
import { RestrictSheet } from "./restrict-sheet";

/**
 * Who is watching the stream right now, for whoever moderates it: a pane of the control room. Its
 * people are there only while the stream is on air.
 */
export function ViewersPane({ stream }: { stream: live.Stream }) {
  const query = useViewers(stream);
  const [restricting, setRestricting] = useState<common.UserSummary | null>(null);
  return (
    <>
      <ViewerList stream={stream} query={query} onRestrict={setRestricting} />
      <Restricting stream={stream} user={restricting} onClose={() => setRestricting(null)} />
    </>
  );
}

/** The same list over the page of the stream, for a moderator who has no control room. */
export function ViewersSheet({ stream, onClose }: { stream: live.Stream; onClose(): void }) {
  const { t } = useTranslation("live");
  const { height } = useWindowDimensions();
  // Read here and not in the sheet, which is drawn outside the screen it belongs to.
  const query = useViewers(stream);
  const [restricting, setRestricting] = useState<common.UserSummary | null>(null);
  return (
    <>
      <Sheet visible onClose={onClose} testID="viewers-sheet">
        <View className="-mx-2" style={{ height: height * 0.6 }}>
          <Text accessibilityRole="header" className="px-4 text-lg font-black text-ink">
            {t("viewersList.title")}
          </Text>
          <ViewerList stream={stream} query={query} onRestrict={setRestricting} />
        </View>
      </Sheet>
      <Restricting stream={stream} user={restricting} onClose={() => setRestricting(null)} />
    </>
  );
}

/** A restriction is the channel's: one being written stays when the stream ends under it. */
function Restricting({
  stream,
  user,
  onClose,
}: {
  stream: live.Stream;
  user: common.UserSummary | null;
  onClose(): void;
}) {
  if (!user) return null;
  return (
    <RestrictSheet channelId={stream.summary?.channel?.id ?? ""} user={user} onClose={onClose} />
  );
}

function ViewerList({
  stream,
  query,
  onRestrict,
}: {
  stream: live.Stream;
  query: ReturnType<typeof useViewers>;
  onRestrict(user: common.UserSummary): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("live");
  const ink = useTheme().colors["ink-soft"];
  const selfId = useMe()?.user?.id;
  const status = stream.summary?.status;
  if (status !== live.StreamStatus.LIVE)
    return (
      <EmptyState
        emoji="👀"
        title={t(
          status === live.StreamStatus.ENDED ? "viewersList.endedTitle" : "viewersList.notYetTitle",
        )}
      />
    );
  const first = query.data?.pages[0];
  const viewers = viewersOf(query.data?.pages ?? []);
  const count = (value: bigint) => compactCount(Number(value), i18n.language);
  return (
    <FlashList
      testID="viewers"
      data={viewers}
      keyExtractor={(viewer) => viewer.user?.id ?? ""}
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
            {mayRestrict(item, stream.viewer, selfId) && (
              <IconButton
                testID={`viewer-restrict-${user.handle}`}
                icon={<Timer size={18} color={ink} />}
                label={t("moderation.restrictUser", { name: nameOf({ user }) })}
                onPress={() => onRestrict(user)}
              />
            )}
          </UserRow>
        );
      }}
    />
  );
}
