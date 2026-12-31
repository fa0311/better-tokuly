import { createFileRoute } from "@tanstack/react-router";
import { QuestAdminScreen } from "#/features/quest/admin-screen";

// Staff: badges given and taken by hand.
export const Route = createFileRoute("/_app/admin/badges")({ component: QuestAdminScreen });
