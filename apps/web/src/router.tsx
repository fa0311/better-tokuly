import { QueryClientProvider } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { getGlobalStartContext } from "@tanstack/react-start";
import { keepAnswered } from "@tokuly/core/chat/personas";
import { holdNamed } from "@tokuly/core/identity/held";
import { rereadWhenBack } from "@tokuly/core/query";
import { RouteError } from "#/components/route-error";
import { notePageNavigation, pageScrollerToReset } from "#/components/ui/scroller";
import { api } from "#/lib/api";
import { hearLinks } from "#/lib/followed-link";
import { hearPages } from "#/lib/join-asked";
import { followOverlays, hearBackFirst } from "#/lib/overlay-history";
import { type Answers, answersOf, createQueryClient, takeAnswers } from "#/lib/query";
import { pagePlacing, placesKey } from "#/lib/scroll-places";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const queryClient = createQueryClient();
  if (typeof document !== "undefined") {
    hearBackFirst();
    // Whom an answer or an event names is held before what asked for it draws its rows.
    api().onAnswer((answer, schema) => {
      holdNamed(queryClient, schema, answer);
      keepAnswered(queryClient, answer);
    });
    rereadWhenBack(queryClient, api().reach);
  }
  const placing = pagePlacing();
  const router = createTanStackRouter({
    routeTree,
    context: { queryClient },
    // The nonce of this response's Content-Security-Policy (`src/start.ts`), on the server only.
    ssr: { nonce: getGlobalStartContext()?.nonce },
    // What the server asked while it rendered the page (`lib/sign-in-answers.ts`) comes with it.
    dehydrate: () => ({ answers: answersOf(queryClient) as never }),
    hydrate: ({ answers }: { answers: Answers }) => takeAnswers(queryClient, answers),
    // Back and forward return each scroller to where it was; a new navigation starts the page's at the top
    // (`#/components/ui/scroller`; the window scrolls on the pages outside the shell). The page that came with the
    // document stays where the person has it (`lib/scroll-places.ts`).
    scrollRestoration: placing.places,
    getScrollRestorationKey: placesKey,
    scrollToTopSelectors: [pageScrollerToReset],
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    // A page that fails shows so in its place, inside the layout around it.
    defaultErrorComponent: RouteError,
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  // Back closes the topmost overlay before it leaves the page.
  if (typeof document !== "undefined") {
    placing.follow(router);
    followOverlays(router);
    hearLinks(router);
    hearPages(router);
    // A tab of the page keeps the page where it is; any other navigation starts at the top.
    router.history.subscribe(({ location }) => notePageNavigation(location.href));
  }
  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
