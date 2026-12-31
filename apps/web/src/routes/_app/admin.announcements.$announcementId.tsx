import { createFileRoute } from "@tanstack/react-router";
import { AnnouncementEditorScreen } from "#/features/admin/announcements/editor-screen";

export const Route = createFileRoute("/_app/admin/announcements/$announcementId")({
  component: EditAnnouncementPage,
});

function EditAnnouncementPage() {
  const { announcementId } = Route.useParams();
  return <AnnouncementEditorScreen key={announcementId} announcementId={announcementId} />;
}
