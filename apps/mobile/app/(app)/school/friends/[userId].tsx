import { useLocalSearchParams } from "expo-router";
import { FriendTimetableScreen } from "#/features/school/friend-timetable-screen";

export default function FriendTimetable() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  return <FriendTimetableScreen userId={userId ?? ""} />;
}
