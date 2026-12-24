import { useLocalSearchParams } from "expo-router";
import {
  FOLLOW_TABS,
  FollowListsScreen,
  type FollowListTab,
} from "#/features/friends/follows-screen";

export default function FollowLists() {
  const { handle, tab } = useLocalSearchParams<{ handle: string; tab?: string }>();
  const shown = FOLLOW_TABS.find((candidate) => candidate === tab) ?? "followers";
  return <FollowListsScreen key={handle} handle={handle} tab={shown as FollowListTab} />;
}
