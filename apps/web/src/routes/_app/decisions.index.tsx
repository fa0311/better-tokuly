import { createFileRoute } from "@tanstack/react-router";
import { DecisionsScreen } from "#/features/decisions/decisions-screen";

export const Route = createFileRoute("/_app/decisions/")({ component: DecisionsScreen });
