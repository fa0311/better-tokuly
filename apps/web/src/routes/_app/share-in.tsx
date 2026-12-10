import { createFileRoute } from "@tanstack/react-router";
import { ShareInScreen } from "#/features/pwa/share-in-screen";
import { SHARE_IN_PATH, sharedText } from "#/lib/shared-in";

/**
 * `/share-in`: where the system's share sheet sends what is shared with the installed app (the
 * manifest's `share_target`). The service worker keeps the posted form and comes here; where
 * no worker runs yet the server answers the post itself and passes on the text, without the files.
 */
export const Route = createFileRoute("/_app/share-in")({
  validateSearch: (search): { text?: string } => ({
    text: typeof search.text === "string" ? search.text.slice(0, 4000) : undefined,
  }),
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData().catch(() => undefined);
        const field = (name: string) => {
          const value = form?.get(name);
          return typeof value === "string" ? value : "";
        };
        const text = sharedText(field("title"), field("text"), field("url")).slice(0, 4000);
        const location = text ? `${SHARE_IN_PATH}?text=${encodeURIComponent(text)}` : SHARE_IN_PATH;
        return new Response(null, { status: 303, headers: { location } });
      },
    },
  },
  component: ShareInPage,
});

function ShareInPage() {
  const { text } = Route.useSearch();
  return <ShareInScreen text={text} />;
}
