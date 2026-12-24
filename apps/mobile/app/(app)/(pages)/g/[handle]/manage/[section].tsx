import { useLocalSearchParams } from "expo-router";
import { ManageSectionScreen } from "#/features/community/manage/manage-screen";

export default function ManageSection() {
  const { handle, section } = useLocalSearchParams<{ handle: string; section: string }>();
  return <ManageSectionScreen key={`${handle}/${section}`} handle={handle} section={section} />;
}
