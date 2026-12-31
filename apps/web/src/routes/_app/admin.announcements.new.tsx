import { createFileRoute } from "@tanstack/react-router";
import { AnnouncementEditorScreen } from "#/features/admin/announcements/editor-screen";

export const Route = createFileRoute("/_app/admin/announcements/new")({
  component: NewAnnouncementPage,
});

function NewAnnouncementPage() {
  return <AnnouncementEditorScreen />;
}
