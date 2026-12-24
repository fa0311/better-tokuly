import { useLocalSearchParams } from "expo-router";
import { ManageScreen } from "#/features/community/manage/manage-screen";

export default function Manage() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  return <ManageScreen key={handle} handle={handle} />;
}
