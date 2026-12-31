import { DirectionProvider } from "@base-ui/react/direction-provider";
import latin400 from "@fontsource/m-plus-rounded-1c/files/m-plus-rounded-1c-latin-400-normal.woff2?url";
import latin700 from "@fontsource/m-plus-rounded-1c/files/m-plus-rounded-1c-latin-700-normal.woff2?url";
import latin900 from "@fontsource/m-plus-rounded-1c/files/m-plus-rounded-1c-latin-900-normal.woff2?url";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { languageDirection } from "@tokuly/i18n/language";
import { type ReactNode, useEffect, useRef } from "react";
import { I18nextProvider } from "react-i18next";
import { PermissionHost } from "#/components/permission-host";
import { ReloadOffer } from "#/components/reload-offer";
import { Toaster } from "#/components/ui/toaster";
import { UnsentHost } from "#/components/unsent-host";
import { LOADED_FILES_SCRIPT, PWA_LINKS, PWA_META } from "#/features/pwa/head";
import { api } from "#/lib/api";
import { BOOT_SCRIPT } from "#/lib/appearance";
import { watchClientErrors } from "#/lib/client-errors";
import { watchForRedeploy } from "#/lib/deploy";
import { EARLY_SUBMIT_SCRIPT } from "#/lib/early-submit";
import { isEmbedded, tellApp } from "#/lib/embedded";
import { FALLBACK_FACES_SCRIPT } from "#/lib/fallback-faces";
import i18n, { createI18n, normalizeLanguage, wordsFor } from "#/lib/i18n";
import { openOverlays, watchOverlays } from "#/lib/overlay-history";
import { getRequestStart, type RequestStart } from "#/lib/request-start";
import { keepTypedInView } from "#/lib/typed-in-view";
import { useTranslation } from "#/lib/use-translation";
import { startSession, useSessionRead } from "#/stores/session";
import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Decided once per page load on the server and handed to the client, so both render the
  // same language, and the session settles without the client reading a cookie.
  // The words of the page being opened are there before it shows.
  beforeLoad: async ({ location }) => {
    await wordsFor(location.pathname);
  },
  loader: () => getRequestStart(),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        // The page ends where the keyboard begins, so what is fixed to its foot or centred in it stands above.
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
      },
      ...(loaderData
        ? [
            { title: loaderData.title },
            { name: "description", content: loaderData.description },
            // What other products show for a link to this page.
            ...loaderData.cardMeta,
          ]
        : []),
      // Theme colour and the tags that make the installed app look like one.
      ...PWA_META,
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // Every page has Latin letters, and they are as wide as in no other typeface: here before the text.
      ...[latin400, latin700, latin900].map((href) => ({
        rel: "preload",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
        href,
      })),
      // Icons, the manifest and the launch images.
      ...PWA_LINKS,
      ...(loaderData?.cardLinks ?? []),
    ],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
  notFoundComponent: NotFound,
});

function NotFound() {
  const { t } = useTranslation("common");
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <div className="text-6xl">🧭</div>
        <h1 className="mt-4 text-2xl font-black">{t("document.notFound")}</h1>
        <a
          href="/"
          className="pressable sticker mt-6 inline-flex h-12 items-center rounded-full bg-brand px-6 font-black text-on-brand"
        >
          {t("document.home")}
        </a>
      </div>
    </main>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  // While this module is hot-reloaded in development the loader data can be
  // missing for a moment; the document already says which language it is in.
  const loaded = Route.useLoaderData() as RequestStart | undefined;
  const language =
    loaded?.language ??
    normalizeLanguage(typeof document === "undefined" ? undefined : document.documentElement.lang);
  // Server: a fresh instance per request. Browser: the shared instance, which
  // booted in the same language from <html lang>.
  const instance = typeof window === "undefined" ? createI18n(language) : i18n;
  const nonce = useRouter().options.ssr?.nonce;
  return (
    <html lang={language} dir={languageDirection(language)} suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static boot scripts, no user input
          dangerouslySetInnerHTML={{
            __html: LOADED_FILES_SCRIPT + BOOT_SCRIPT + EARLY_SUBMIT_SCRIPT + FALLBACK_FACES_SCRIPT,
          }}
        />
        <HeadContent />
      </head>
      <body>
        <I18nextProvider i18n={instance}>
          <LocaleContent initial={loaded}>{children}</LocaleContent>
        </I18nextProvider>
        <Scripts />
      </body>
    </html>
  );
}

function LocaleContent({ children, initial }: { children: ReactNode; initial?: RequestStart }) {
  const { t, i18n } = useTranslation("common");
  const lastTitle = useRef(initial?.title);
  const lastDescription = useRef(initial?.description);
  const language = normalizeLanguage(i18n.language);
  const title = t("document.title");
  const description = t("document.description");
  useEffect(() => {
    if (!initial) return;
    // Leave route-specific metadata (e.g. API docs) in place.
    if (document.title === lastTitle.current) document.title = title;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta && meta.content === lastDescription.current) meta.content = description;
    lastTitle.current = title;
    lastDescription.current = description;
  }, [description, initial, title]);
  return <DirectionProvider direction={languageDirection(language)}>{children}</DirectionProvider>;
}

function RootComponent() {
  const handedOff = (Route.useLoaderData() as RequestStart | undefined)?.handedOff ?? false;
  const router = useRouter();
  // Inside the app's web screen (`#/lib/embedded`) the app shows its own loading state until the
  // session is settled here: from then on a page, a gate before it, the sign-in or what failed draws.
  const settled = !useSessionRead().isPending;
  useEffect(() => {
    if (settled) tellApp({ type: "ready" });
  }, [settled]);
  // And where its back goes: into the page while an overlay is open or a page lies before this one.
  useEffect(() => {
    if (!isEmbedded()) return;
    const tell = () =>
      tellApp({ type: "back", inPage: router.history.canGoBack() || openOverlays() > 0 });
    tell();
    const stopHistory = router.history.subscribe(tell);
    const stopOverlays = watchOverlays(tell);
    return () => {
      stopHistory();
      stopOverlays();
    };
  }, [router]);
  useEffect(() => {
    startSession({ handedOff });
    const stopReports = watchClientErrors(() => router.state.matches.at(-1)?.routeId ?? "");
    const stopRedeploy = watchForRedeploy(api().versionGate);
    return () => {
      stopReports();
      stopRedeploy();
    };
  }, [handedOff, router]);
  useEffect(keepTypedInView, []);
  return (
    <>
      <Outlet />
      <PermissionHost />
      <UnsentHost />
      <Toaster />
      <ReloadOffer />
    </>
  );
}
