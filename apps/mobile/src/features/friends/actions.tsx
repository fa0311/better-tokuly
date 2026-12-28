import { useQueryClient } from "@tanstack/react-query";
import { common, type geo, identity, type social } from "@tokuly/api";
import { type Offers, offers, type Said, type Surface } from "@tokuly/core/actions";
import { ghostRuleFor, reelPath } from "@tokuly/core/map";
import { type Href, router } from "expo-router";
import { MoreHorizontal } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { startCall, useCallSession } from "#/features/chat/calls/session";
import { useOpenDirect } from "#/features/chat/open-direct";
import { ActionButtons, type ActionRuns, useSlotActions } from "#/features/engagement/action-tiles";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { AlertSheet } from "#/features/map/alerts";
import { useGhostSettings, useReelTray } from "#/features/map/data";
import { GhostPick, useSetGhost } from "#/features/map/ghost";
import { useLocations } from "#/features/map/locations-store";
import { ReactionBar } from "#/features/map/nudge-row";
import { buzz, knock, tryBump } from "#/features/map/nudges";
import { PanelLoading } from "#/features/map/panel-parts";
import { TripSheet } from "#/features/map/trip-sheet";
import { useMe } from "#/features/session/store";
import { HangoutForm } from "#/features/spaces/hangout-form";
import { useNow } from "#/lib/clock";
import { useTheme } from "#/lib/theme";
import { useStar } from "./data";
import { messageFriend } from "./message";

export interface FriendAbout {
  user: common.UserSummary;
  relationship: identity.Relationship;
  /**
   * Whether they take messages and calls from the viewer, as the answer that shows them says
   * (`Friend.reach`, `Profile.reach`, `ViewerState.reach`). Without one neither is offered.
   */
  reach: Said["friend"]["reach"];
  /** What they are called here, when it is not their name (a nickname). */
  name?: string;
}

/** The actions that ask something first, in a sheet over the screen. */
type Asked = "wayThere" | "hangout" | "react" | "ghost" | "alert" | "report";

/**
 * What can be done with a person (`@tokuly/core/actions`), for any surface of the app, as the
 * web's hook of the same name: the slots to draw, what each does with this person filled in, and
 * the sheets they open, rendered once beside them.
 */
export function useFriendActions(
  { user, relationship, reach, name: called }: FriendAbout,
  surface: Surface,
  own: ActionRuns = {},
  /** How I would get to them, as chosen beside the travel time. */
  mode?: geo.TravelMode,
): { offers: Offers; runs: ActionRuns; sheets: ReactNode } {
  const nameOf = useNameOf();
  const name = called ?? nameOf({ user });
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  const location = useLocations((state) => state.friends[user.id]);
  const position = useLocations((state) => state.own);
  const inCall = useCallSession((state) => state.active !== null);
  const isFriend = relationship === identity.Relationship.FRIENDS;
  const { data: ghost } = useGhostSettings(isFriend);
  const { data: tray } = useReelTray(isFriend && surface !== "row");
  const [starred, star] = useStar(user.id, name, isFriend);
  const now = useNow();
  const call = useOpenDirect((id) => void startCall(queryClient, id, false));
  const subject = { type: common.SubjectType.USER, id: user.id };
  const share = useShareSheet(subject, { title: name });
  const [asked, setAsked] = useState<Asked>();
  const ask = (what: Asked) => () => setAsked(what);
  const close = () => setAsked(undefined);

  return {
    offers: offers(
      "friend",
      { id: user.id, handle: user.handle },
      {
        relationship,
        reach,
        inCall,
        location,
        own: position,
        ghost,
        reel: tray ? tray.entries.some((entry) => entry.user?.id === user.id) : "unknown",
        starred,
        now,
      },
      { surface, client: "app" },
    ),
    runs: {
      message: () => void messageFriend(user.id),
      call: () => call.open(user.id),
      wayThere: ask("wayThere"),
      react: ask("react"),
      bump: () => void tryBump(myId),
      buzz: () => void buzz({ user, name }),
      knock: () => void knock({ user, name }),
      hangout: ask("hangout"),
      reel: () => router.navigate(reelPath(user.id) as Href),
      share: share.open,
      alert: ask("alert"),
      star: () => star(!starred),
      ghost: ask("ghost"),
      report: ask("report"),
      ...own,
    },
    sheets: (
      <>
        <TripSheet
          visible={asked === "wayThere"}
          onClose={close}
          destination={{ target: { case: "userId", value: user.id }, name }}
          mode={mode}
        />
        <AlertSheet visible={asked === "alert"} onClose={close} subject={{ id: user.id, name }} />
        <HangoutForm visible={asked === "hangout"} onClose={close} invited={[user]} />
        <TitledSheet visible={asked === "react"} onClose={close} title="reactions.title">
          <ReactionBar userIds={[user.id]} />
        </TitledSheet>
        <TitledSheet
          visible={asked === "ghost"}
          onClose={close}
          title="ghost.forThisFriend"
          name={name}
        >
          <GhostForFriend userId={user.id} name={name} />
        </TitledSheet>
        {share.sheet}
        <ReportSheet subject={asked === "report" ? subject : null} onClose={close} />
      </>
    ),
  };
}

/** At the end of a friend's row in a list: the first thing to do with them, and the rest in a sheet. */
export function FriendRowActions({
  friend,
  user,
}: {
  friend: social.Friend;
  user: common.UserSummary;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const name = friend.nickname || nameOf({ user });
  const { offers, runs, sheets } = useFriendActions(
    { user, name, relationship: identity.Relationship.FRIENDS, reach: friend.reach },
    "row",
  );
  const [open, setOpen] = useState(false);
  return (
    <View className="flex-row items-center">
      <ActionButtons slots={offers.front} runs={runs} />
      <IconButton
        look="bar"
        testID={`friend-more-${user.handle}`}
        label={t("profile.more")}
        onPress={() => setOpen(true)}
        icon={<MoreHorizontal size={22} color={colors.ink} />}
      />
      <ActionSheet
        visible={open}
        title={name}
        actions={useSlotActions(offers.more, runs)}
        onClose={() => setOpen(false)}
      />
      {sheets}
    </View>
  );
}

function TitledSheet({
  visible,
  onClose,
  title,
  name,
  children,
}: {
  visible: boolean;
  onClose(): void;
  title: "reactions.title" | "ghost.forThisFriend";
  name?: string;
  children: ReactNode;
}) {
  const { t } = useTranslation("map");
  return (
    <Sheet visible={visible} onClose={onClose}>
      {visible && (
        <View className="gap-4 px-3 pt-1 pb-2">
          <Text className="text-xl font-black text-ink">{t(title, { name })}</Text>
          {children}
        </View>
      )}
    </Sheet>
  );
}

/** How I show myself to one friend. */
export function GhostForFriend({ userId, name }: { userId: string; name: string }) {
  const { t } = useTranslation("map");
  const ghost = useGhostSettings();
  const setGhost = useSetGhost();
  const now = useNow();
  if (notRead(ghost))
    return <NotRead compact query={ghost} namespace="map" loading={<PanelLoading />} />;
  return (
    <GhostPick
      label={t("ghost.forThisFriend", { name })}
      current={ghostRuleFor(ghost.data, userId, now)}
      onPick={(mode) => setGhost.mutate({ userIds: [userId], mode, durationSeconds: 0 })}
    />
  );
}
