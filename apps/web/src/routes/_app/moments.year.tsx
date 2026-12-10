import { createFileRoute } from "@tanstack/react-router";
import { MomentYearScreen } from "#/features/moments/year-screen";

export const Route = createFileRoute("/_app/moments/year")({ component: MomentYearScreen });
