import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { answerHangout, forgetHangout, spacesKeys } from "@tokuly/core/spaces";
import { Plus } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { CountBadge, NotRead, notRead } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { sticker, useTheme } from "#/lib/theme";
import { CreateSheet } from "./create-sheet";
import {
  hangoutClient,
  useHangouts,
  useLiveSpaces,
  useMySpaces,
  useSpacesConfig,
  useUpcomingSpaces,
} from "./data";
import { HangoutForm } from "./hangout-form";
import { HangoutCard, SpaceCard } from "./parts";

type Tab = "discover" | "hangouts";

/** A heading over a group of cards; nothing at all when the group is empty. */
function Shelf({
  title,
  children,
  testID,
}: {
  title: string;
  children: ReactNode[];
  testID: string;
}) {
  if (children.length === 0) return null;
  return (
    <View testID={testID} className="gap-3 pb-6">
      <Text className="text-lg font-black text-ink">{title}</Text>
      {children}
    </View>
  );
}

/** `/spaces`: who is talking now (friends first), what is coming, and the viewer's hangouts. */
export function BrowseSpacesScreen() {
  const { t } = useTranslation("spaces");
  const [tab, setTab] = useState<Tab>("discover");
  const invitations = useHangouts().data?.invitations.length ?? 0;
  return (
    <View className="flex-1 bg-bg" testID="spaces-browse">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="spaces-tab"
          items={[
            { value: "discover", label: t("tabs.discover") },
            { value: "hangouts", label: t("tabs.hangouts"), badge: invitations },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={["discover", "hangouts"] as const} value={tab} onChange={setTab}>
        {(page) => (page === "discover" ? <Discover /> : <Hangouts />)}
      </TabPages>
    </View>
  );
}

function Discover() {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const [creating, setCreating] = useState<"now" | "later" | null>(null);
  const config = useSpacesConfig();
  const mine = useMySpaces();
  const friends = useLiveSpaces(spaces.LiveScope.FRIENDS);
  const trending = useLiveSpaces(spaces.LiveScope.PUBLIC);
  const upcoming = useUpcomingSpaces();
  const friendRooms = friends.data?.pages.flatMap((page) => page.spaces) ?? [];
  const shown = new Set(friendRooms.map((space) => space.id));
  // A friends' room that is also public is not listed twice.
  const publicRooms = (trending.data?.pages.flatMap((page) => page.spaces) ?? []).filter(
    (space) => !shown.has(space.id),
  );
  const planned = upcoming.data?.pages.flatMap((page) => page.spaces) ?? [];
  // The viewer's own rooms still ahead, first: the host starts or cancels them from their page.
  const myPlanned = (mine.data?.pages.flatMap((page) => page.spaces) ?? []).filter(
    (space) => space.state === spaces.SpaceState.SCHEDULED,
  );
  const mineShown = new Set(myPlanned.map((space) => space.id));
  const audioOff = config.data?.audioEnabled === false;
  const reads = [friends, trending, mine, upcoming];
  return (
    <>
      <ScrollView
        testID="spaces-discover"
        contentContainerClassName="px-4 pt-2 pb-12"
        refreshControl={
          <PullRefreshControl
            refresh={async () => {
              await Promise.all([
                friends.refetch(),
                trending.refetch(),
                upcoming.refetch(),
                mine.refetch(),
              ]);
            }}
          />
        }
      >
        <View className="flex-row flex-wrap gap-2 pb-5">
          <Button
            testID="spaces-create"
            icon={<Plus size={18} color={colors["on-brand"]} />}
            disabled={audioOff}
            onPress={() => setCreating("now")}
          >
            {t("create")}
          </Button>
          <Button testID="spaces-schedule" variant="secondary" onPress={() => setCreating("later")}>
            {t("mine.schedule")}
          </Button>
        </View>
        {audioOff && (
          <Text className="mb-5 rounded-card bg-sun/40 px-4 py-3 text-sm font-bold text-ink">
            {t("audioOff")}
          </Text>
        )}
        <Shelf title={t("discover.friends")} testID="spaces-friends">
          {friendRooms.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </Shelf>
        <Shelf title={t("discover.trending")} testID="spaces-trending">
          {publicRooms.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </Shelf>
        <LoadMore button query={trending} />
        {reads.some(notRead) ? (
          <NotRead query={reads} namespace="spaces" />
        ) : friendRooms.length + publicRooms.length === 0 ? (
          <Nothing of="spaces" runs={{ space: () => setCreating("now") }} />
        ) : null}
        <Shelf title={t("tabs.mine")} testID="spaces-mine">
          {myPlanned.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </Shelf>
        <Shelf title={t("discover.upcoming")} testID="spaces-upcoming">
          {planned
            .filter((space) => !mineShown.has(space.id))
            .map((space) => (
              <SpaceCard key={space.id} space={space} />
            ))}
        </Shelf>
      </ScrollView>
      <CreateSheet
        visible={creating !== null}
        initialMode={creating ?? "now"}
        onClose={() => setCreating(null)}
      />
    </>
  );
}

function Hangouts() {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const board = useHangouts();
  const [answering, setAnswering] = useState("");
  const [creating, setCreating] = useState(false);
  const respond = async (hangout: spaces.Hangout, accept: boolean) => {
    setAnswering(hangout.id);
    try {
      const answered = await asAccount(() =>
        answerHangout(
          queryClient,
          hangout.id,
          hangoutClient().respondToHangoutInvite({ hangoutId: hangout.id, accept }),
        ),
      );
      if (!answered) return;
      if (accept) {
        toast.success(t("toast.hangoutJoined"));
      } else forgetHangout(queryClient, hangout.id);
      void queryClient.invalidateQueries({ queryKey: spacesKeys.hangouts });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
    } finally {
      setAnswering("");
    }
  };
  const invitations = board.data?.invitations ?? [];
  const hangouts = board.data?.hangouts ?? [];
  return (
    <ScrollView
      testID="spaces-hangouts"
      contentContainerClassName="gap-3 px-4 pt-2 pb-12"
      refreshControl={<PullRefreshControl refresh={() => board.refetch()} />}
    >
      <Button
        testID="hangouts-create"
        variant="secondary"
        icon={<Plus size={18} color={colors.ink} />}
        onPress={() => setCreating(true)}
      >
        {t("hangoutForm.createTitle")}
      </Button>
      <HangoutForm visible={creating} onClose={() => setCreating(false)} />
      {invitations.length > 0 && (
        <View className="flex-row items-center gap-2 pt-3">
          <Text className="text-lg font-black text-ink">{t("hangouts.invitations")}</Text>
          <CountBadge count={invitations.length} />
        </View>
      )}
      {invitations.map((hangout) => (
        <View
          key={hangout.id}
          testID="hangout-invitation"
          className="gap-3 rounded-card bg-surface p-4"
          style={sticker(colors)}
        >
          <Text className="text-base font-black text-ink">
            {`${hangout.emoji} ${hangout.name}`.trim()}
          </Text>
          <Text className="text-xs font-bold text-ink-soft">
            {t("hangouts.invitedBy", {
              name: nameOf({ user: hangout.owner }),
              count: hangout.memberCount,
            })}
          </Text>
          <View className="flex-row gap-2">
            <Button
              testID="hangout-accept"
              size="sm"
              loading={answering === hangout.id}
              onPress={() => void respond(hangout, true)}
            >
              {t("hangouts.accept")}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={answering === hangout.id}
              onPress={() => void respond(hangout, false)}
            >
              {t("hangouts.decline")}
            </Button>
          </View>
        </View>
      ))}
      {hangouts.length > 0 && invitations.length > 0 && <View className="h-3" />}
      {hangouts.map((hangout) => (
        <HangoutCard key={hangout.id} hangout={hangout} />
      ))}
      {notRead(board) ? (
        <NotRead query={board} />
      ) : hangouts.length + invitations.length === 0 ? (
        <Nothing of="hangouts" />
      ) : null}
    </ScrollView>
  );
}
