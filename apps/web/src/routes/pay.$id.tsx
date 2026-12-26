import { createFileRoute } from "@tanstack/react-router";
import { NO_FRAMING } from "#/features/dev/oauth/headers";
import { PayPage } from "#/features/miniapps/pay-page";

/**
 * `/pay/<id>`: where an application sends a person to answer a payment it asked for. Like the consent
 * page it works for visitors who still have to sign in, and may never be shown inside a frame.
 */
export const Route = createFileRoute("/pay/$id")({
  ssr: false,
  headers: () => NO_FRAMING,
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  return <PayPage key={id} id={id} />;
}
