import { useLocalSearchParams } from "expo-router";
import { type FriendsTab, SchoolFriendsScreen } from "#/features/school/friends-screen";

export default function SchoolFriends() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const initialTab: FriendsTab = tab === "free" ? "free" : "timetables";
  return <SchoolFriendsScreen initialTab={initialTab} />;
}
