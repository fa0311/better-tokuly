import { createFileRoute } from "@tanstack/react-router";
import { MoveScreen } from "#/features/federation/move-screen";

export const Route = createFileRoute("/_app/settings/move")({ component: MoveScreen });
