import { useLocalSearchParams } from "expo-router";
import { AnnouncementsScreen } from "#/features/announcements/announcements-screen";
import { parseCategory } from "#/features/announcements/data";

export default function Announcements() {
  const { category } = useLocalSearchParams<{ category?: string }>();
  return <AnnouncementsScreen category={parseCategory(category)} />;
}
