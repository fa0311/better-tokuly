import { useLocalSearchParams } from "expo-router";
import { FriendsScreen } from "#/features/friends/friends-screen";

export default function Friends() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  return <FriendsScreen key={tab} tab={tab} />;
}
