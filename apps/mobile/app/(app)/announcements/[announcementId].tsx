import { useLocalSearchParams } from "expo-router";
import { AnnouncementScreen } from "#/features/announcements/announcement-screen";

export default function Announcement() {
  const { announcementId } = useLocalSearchParams<{ announcementId: string }>();
  return <AnnouncementScreen key={announcementId} announcementId={announcementId} />;
}
