import { followTabs } from "@tokuly/core/friends/follow-lists";
import { useLocalSearchParams } from "expo-router";
import { FollowListsScreen } from "#/features/friends/follows-screen";

export default function FollowLists() {
  const { handle, tab } = useLocalSearchParams<{ handle: string; tab?: string }>();
  const shown = followTabs(false).find((candidate) => candidate === tab) ?? "followers";
  return <FollowListsScreen key={handle} handle={handle} tab={shown} />;
}
