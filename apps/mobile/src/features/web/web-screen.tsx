import { router, useNavigation } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, BackHandler, Linking, Text, View } from "react-native";
import { WebView, type WebViewNavigation } from "react-native-webview";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { SafeAreaView } from "#/components/safe-area";
import { BackButton, goBack } from "#/components/screen-header";
import { openHref } from "#/features/navigation/tabs-under";
import { AccountChanged, currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { clearWebData } from "#/platform/web-data";
import { screenFor } from "#/seams/links";
import {
  isSuperseded,
  opensOutside,
  requestWebSession,
  staysInApp,
  VERIFIER_HEADER,
  type WebSession,
} from "./handoff";
import { pagePath, parseWebMessage, samePage } from "./messages";
import { webScreenOpened } from "./open-screens";
import { isWebScreen } from "./web-href";

/**
 * The web view without extra props. Its default (`P = undefined`) makes the
 * props `WebViewProps & undefined`, which is `never` to TypeScript 7.
 */
const TokulyWebView = WebView<object>;

type Opening =
  | { status: "loading" }
  | { status: "ready"; session: WebSession }
  | { status: "failed"; message: string };

/** The web's sign-in: where a hand-off that did not work, or a web session that ended, leads. */
const SIGN_IN = "/login";
/** How long after the web view reports a new address its history has the entry. */
const STEP_BACK_MS = 300;
/** How long a page may take to draw before the loading state offers to try again. */
const SLOW_MS = 12_000;

/** The session of the account in use, or `null`. */
function useActiveSessionId(): string | null {
  return useSessionStore((s) => (s.state.status === "signedIn" ? s.state.sessionId : null));
}

/**
 * A screen of the web app shown in the app, signed in as the account in use.
 *
 * Opening it asks for a one-time hand-off code as that account
 * (`requestWebSession`) and loads it: the web view never sees the app's
 * tokens. Nothing of one account reaches another:
 * - a code that comes back after another account took over is dropped, and
 *   the web view only shows while its account is still the active one;
 * - the web view is incognito and keyed by its account's session, and the
 *   web views' data (cookies on disk too, localStorage, cache: Android
 *   shares them between all web views) is cleared before one opens, when
 *   the last one closes (`open-screens.ts`) and before every switch or
 *   sign-out (`lifecycle.ts`); the app's own API calls never carry cookies
 *   (`lib/api.ts`);
 * - a switch or a sign-out starts the signed-in screens over, which closes
 *   it, and the server ends the web session with the app's session.
 *
 * The server keeps one web session per app session. A web screen that is
 * back on show after a newer one opened over it asks for a hand-off again.
 *
 * Links to anywhere but this server open in the system browser (web, mail,
 * phone and message links; nothing else leaves the page: `opensOutside`);
 * embeds of other sites (frames) stay in the page.
 *
 * It is a screen of the app, not a browser tab. The web knows it is shown
 * here (the web view's bridge is its marker: `apps/web/src/lib/embedded.ts`)
 * and draws the page alone, without its header and its tab bar; the header
 * is the app's:
 * - its title is the page's name, which the page sends (`messages.ts`), never
 *   the document's title, which is the site's;
 * - its back, like the system's, goes back inside the page first (a sheet
 *   closes, the page before comes back), then leaves the screen;
 * - a page the app has a screen of its own for opens there, not in the web view.
 *
 * The loading state stays until the page says it draws, and offers to try
 * again when that takes long. A page that does not load (no network, an
 * error of the server, a web session that did not start or has ended) says
 * so with the same offer: the screen is never left blank.
 */
export function WebScreen({ path }: { path: string }) {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const navigation = useNavigation();
  const activeSessionId = useActiveSessionId();
  const [opening, setOpening] = useState<Opening>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  /** The page of the web on show, as the web view last reported it. */
  const shown = useRef(path);
  const web = useRef<WebView<object>>(null);
  /** Whether back has something to do in the page: as the web view says, and as the page says. */
  const canGoBack = useRef(false);
  const pageCanGoBack = useRef(false);
  /** A back press went into the page and nothing has come of it yet. */
  const backPending = useRef(false);
  /** The page says it draws (`ready`): the loading state goes. */
  const [drawn, setDrawn] = useState(false);
  const drawnNow = useRef(false);
  drawnNow.current = drawn;
  const [slow, setSlow] = useState(false);

  // `attempt` is the retry button: a new code each press.
  useEffect(() => {
    // The account is the one in use now, before anything awaits.
    const account = currentAccount();
    if (!account) return;
    let current = true;
    setOpening({ status: "loading" });
    setDrawn(false);
    setSlow(false);
    canGoBack.current = false;
    pageCanGoBack.current = false;
    backPending.current = false;
    shown.current = path;
    // Nothing an earlier web view stored (another account's storage, cookies
    // a crash left on disk) is there when this one loads.
    clearWebData()
      .then(() => requestWebSession(account, path))
      .then(
        (session) => {
          if (current) setOpening({ status: "ready", session });
        },
        (error: unknown) => {
          if (current && !(error instanceof AccountChanged))
            setOpening({ status: "failed", message: errorMessage(error) });
        },
      );
    return () => {
      current = false;
    };
  }, [path, attempt]);

  // Closing it leaves nothing behind, once no other web screen is open.
  useEffect(() => webScreenOpened(), []);

  // Back on show after a newer web screen opened over it (a push about a
  // note while the wallet was open) and took the web session: it opens again.
  useEffect(() => {
    if (opening.status !== "ready") return;
    const { session } = opening;
    return navigation.addListener("focus", () => {
      if (isSuperseded(session)) setAttempt((n) => n + 1);
    });
  }, [navigation, opening]);

  // A page that takes long to draw: the loading state offers to try again (and keeps loading).
  const loading = opening.status === "ready" && !drawn;
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, [loading]);

  /**
   * One step back inside the page; `false` when the page has none left. A press that went into
   * the page and changed nothing there (the page said it had a step and had none) is not
   * repeated: the next one leaves the screen, so back never does nothing twice.
   */
  const backInPage = useCallback(() => {
    if (backPending.current || !(canGoBack.current || pageCanGoBack.current)) return false;
    backPending.current = true;
    web.current?.goBack();
    return true;
  }, []);

  // Android's back button goes back in the web view first, and so does the header's.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", backInPage);
    return () => subscription.remove();
  }, [backInPage]);
  useEffect(() => {
    navigation.setOptions({
      headerBackVisible: false,
      headerLeft: () => (
        <BackButton
          testID="web-back"
          onPress={() => {
            if (!backInPage()) goBack();
          }}
        />
      ),
    });
  }, [navigation, backInPage]);

  const failed = (message: string) => setOpening({ status: "failed", message });

  const onNavigation = (state: WebViewNavigation) => {
    canGoBack.current = state.canGoBack;
    backPending.current = false;
    const page = pagePath(state.url, SERVER_URL);
    // The hand-off itself, or another site's page on its way to the system browser.
    if (page === null || page.startsWith("/api/")) return;
    // The web's sign-in: the hand-off was refused, or the web session ended (the server keeps one
    // per app session). Nobody signs in by hand in here: trying again asks for a new hand-off.
    if (samePage(page, SIGN_IN)) return failed(t("web.failedHint"));
    if (samePage(page, shown.current)) return;
    shown.current = page;
    if (samePage(page, path)) return;
    // The page went on to one the app has a screen of its own for: that screen opens, and the
    // web view stays on the page before it (or closes, when this was where it started).
    const native = screenFor(page);
    if (native && !isWebScreen(native)) {
      // Reached from a page that was on show: that page is one step back. Reached while the
      // screen was still opening (the web sent its first page on): nothing is under it.
      if (drawnNow.current) {
        router.push(native as never);
        // The web view steps back once the new entry is in its history: at the moment it
        // reports the address (Android), a step back would still be the page's own.
        setTimeout(() => web.current?.goBack(), STEP_BACK_MS);
      } else {
        // Not replaced: a screen that covers the tabs would take their place too.
        router.back();
        openHref(native);
      }
      return;
    }
    // Another page of the web: its own name follows (`title`), and none stays from the last.
    navigation.setOptions({ title: "" });
  };

  if (opening.status === "failed")
    return (
      <View testID="web-failed" className="flex-1 items-center justify-center gap-3 bg-bg px-6">
        <Heading level={3} centered>
          {t("web.failed")}
        </Heading>
        <Text className="text-center text-sm text-ink-soft">{opening.message}</Text>
        {/* A button starts at the row's edge: in a row of its own it is as wide as its label, centred. */}
        <View className="flex-row">
          <Button variant="secondary" onPress={() => setAttempt((n) => n + 1)}>
            {t("web.retry")}
          </Button>
        </View>
      </View>
    );
  // Only ever the active account's web view.
  if (opening.status === "loading" || opening.session.sessionId !== activeSessionId)
    return (
      <View testID="web-loading" className="flex-1 items-center justify-center gap-3 bg-bg">
        <ActivityIndicator color={colors.brand} />
        <Text className="text-sm text-ink-soft">{t("web.loading")}</Text>
      </View>
    );
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <KeyboardAvoidingView className="flex-1">
        <TokulyWebView
          key={opening.session.sessionId}
          ref={web}
          testID="web-view"
          // The verifier goes with the first load only (react-native-webview
          // sends `headers` on the initial request, not on the redirect or later pages).
          source={{
            uri: opening.session.url,
            headers: { [VERIFIER_HEADER]: opening.session.verifier },
          }}
          incognito
          sharedCookiesEnabled={false}
          thirdPartyCookiesEnabled={false}
          // `target="_blank"` stays in this web view, where the check below sees it.
          setSupportMultipleWindows={false}
          onShouldStartLoadWithRequest={(request) => {
            // iOS asks for frames too: an embed in a note (a video, a song) loads in its frame.
            // Android asks for the top frame only (`isTopFrame` is not given there).
            if (request.isTopFrame === false || staysInApp(request.url)) return true;
            if (opensOutside(request.url)) void Linking.openURL(request.url).catch(() => {});
            return false;
          }}
          onNavigationStateChange={onNavigation}
          // The bridge the page talks through, and the web's marker that it is shown in the app
          // (`window.ReactNativeWebView`). Nothing is injected, and what comes is read as data.
          onMessage={(event) => {
            const message = parseWebMessage(event.nativeEvent.data);
            if (message?.type === "ready") setDrawn(true);
            else if (message?.type === "title") navigation.setOptions({ title: message.title });
            else if (message?.type === "back") {
              pageCanGoBack.current = message.inPage;
              backPending.current = false;
            }
          }}
          // The page itself did not load: no network, the server down or answering with an error.
          onError={() => failed(t("web.failedHint"))}
          onHttpError={(event) => {
            if (event.nativeEvent.statusCode >= 400) failed(t("web.failedHint"));
          }}
          // The system took the web view's process (memory): the page is gone.
          onRenderProcessGone={() => failed(t("web.failedHint"))}
          onContentProcessDidTerminate={() => failed(t("web.failedHint"))}
          style={{ flex: 1, backgroundColor: colors.bg }}
        />
      </KeyboardAvoidingView>
      {!drawn && (
        <View
          testID="web-drawing"
          className="absolute inset-0 items-center justify-center gap-3 bg-bg px-6"
        >
          <ActivityIndicator color={colors.brand} />
          <Text className="text-sm text-ink-soft">{t(slow ? "web.slow" : "web.loading")}</Text>
          {slow && (
            <View className="flex-row">
              <Button variant="secondary" onPress={() => setAttempt((n) => n + 1)}>
                {t("web.retry")}
              </Button>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}
