import { createFileRoute } from "@tanstack/react-router";
import { AboutScreen } from "#/features/miniapps/about-screen";

export const Route = createFileRoute("/_app/miniapps/$appId/about")({ component: About });

function About() {
  return <AboutScreen appId={Route.useParams().appId} />;
}
