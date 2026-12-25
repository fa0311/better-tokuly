import { useQueryClient } from "@tanstack/react-query";
import { common, forAdults } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import {
  admit,
  authorizeMiniApp,
  cardMessage,
  HAND_OVER_TIMEOUT_MS,
  mayAsk,
  miniAppKeys,
  opening,
  personOf,
  QUIET_AFTER_NO_MS,
} from "@tokuly/core/miniapps";
import {
  answer,
  type Call,
  type Card,
  type Id,
  type Response,
  refuse,
} from "@tokuly/miniapp/protocol";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { MoreHorizontal } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, BackHandler, Platform, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from "react-native-webview";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { useNewest } from "#/components/identity";
import { goBack, ScreenHeader } from "#/components/screen-header";
import { toast } from "#/components/toast";
import { useTitleOf } from "#/features/chat/text";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { webScreenOpened } from "#/features/web/open-screens";
import { API_URL, SERVER_URL } from "#/lib/config";
import { errorMessage, notThere } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { clearWebData } from "#/platform/web-data";
import { type dev, messageClient, miniAppClient, useMiniApp, useShareTarget } from "./api";
import { mayLoad, readBridgeMessage, replyScript } from "./bridge";
import { AppIcon } from "./parts";
import { ConsentSheet, FriendsSheet, ShareSheet } from "./sheets";

/** iOS before 27 has no WKWebView geolocation permission delegate. */
const denyMiniAppGeolocation = `(() => {
  const error = Object.freeze({ code: 1, message: "User denied Geolocation" });
  const schedule = globalThis.setTimeout.bind(globalThis);
  const reportDenied = (onError) => {
    if (typeof onError === "function") schedule(() => onError(error), 0);
  };
  const geolocation = Object.freeze({
    getCurrentPosition(_onSuccess, onError) { reportDenied(onError); },
    watchPosition(_onSuccess, onError) { reportDenied(onError); return 0; },
    clearWatch() {},
  });
  const targets = [];
  if (typeof Navigator !== "undefined") targets.push(Navigator.prototype);
  if (typeof navigator !== "undefined") targets.push(navigator);
  for (const target of targets) {
    try {
      Object.defineProperty(target, "geolocation", {
        configurable: false,
        enumerable: true,
        value: geolocation,
        writable: false,
      });
    } catch {}
  }
})();
true;`;

function geolocationE2EConfig() {
  const requested = __DEV__ && process.env.EXPO_PUBLIC_E2E_NATIVE_GEO_DENY === "1";
  const nativeOnly =
    requested && Platform.OS === "ios" && Number.parseInt(String(Platform.Version), 10) >= 27;
  return {
    nativeOnly,
    mode:
      requested && Platform.OS === "ios"
        ? nativeOnly
          ? "Native geolocation denial E2E"
          : "JS shim geolocation denial E2E"
        : undefined,
  };
}

/** The web view without extra props (`WebView<undefined>` is `never` to TypeScript 7). */
const MiniAppWebView = WebView<object>;

/** A call that waits for the person. */
type Waiting =
  | { id: Id; kind: "consent"; scopes: dev.ScopeInfo[]; call: Call }
  | { id: Id; kind: "friends"; max: number }
  /** `clientId` is the message's, made once: a retry after a lost answer posts it once. */
  | { id: Id; kind: "share"; card: Card; clientId: string };

/**
 * `/miniapps/<id>`: an approved mini app in a web view under Tokuly's bar,
 * answering its bridge calls (`docs/develop/miniapps.md`). `path` is a card's page on
 * its origin; `conversationId` the conversation it was opened from, where a
 * card goes.
 */
export function MiniAppScreen({
  appId,
  path,
  conversationId,
  draft = false,
}: {
  appId: string;
  path?: string;
  conversationId?: string;
  /** The person's own draft instead of the approved copy, in developer mode. */
  draft?: boolean;
}) {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const query = useMiniApp(appId, draft);
  const miniApp = query.data?.miniApp;
  // The header keeps its place, with the way back, while the mini app is read and when it is not there.
  if (query.isPending)
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-bg">
        <ScreenHeader backTestID="mini-app-back">{null}</ScreenHeader>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.brand} />
        </View>
      </SafeAreaView>
    );
  if (!miniApp)
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        testID="mini-app-unavailable"
        className="flex-1 bg-bg"
      >
        <ScreenHeader backTestID="mini-app-back">{null}</ScreenHeader>
        <View className="flex-1 items-center justify-center gap-3 px-6">
          {forAdults(query.error) ? (
            <Text className="text-center text-lg font-black text-ink">
              {errorMessage(query.error)}
            </Text>
          ) : (
            <>
              <Text className="text-lg font-black text-ink">{t("miniApps.unavailable")}</Text>
              <Text className="text-center text-sm text-ink-soft">{errorMessage(query.error)}</Text>
            </>
          )}
          <Button center variant="secondary" onPress={() => goBack()}>
            {t("miniApps.back")}
          </Button>
        </View>
      </SafeAreaView>
    );
  return (
    <Host
      key={`${miniApp.appId} ${miniApp.launchUrl}`}
      miniApp={miniApp}
      granted={query.data?.grantedScopes ?? []}
      path={path}
      conversationId={conversationId ?? ""}
      draft={draft}
    />
  );
}

/**
 * The web view and its bridge. What keeps the mini app to itself:
 * - it loads only its approved origin (`mayLoad`; `originWhitelist` lets
 *   every request reach that check, since what it refuses itself it hands to
 *   other apps; Android decides it natively, `pinnedOrigin`), and anything
 *   that still lands elsewhere is taken down;
 * - only its main frame on that origin is answered (`readBridgeMessage`),
 *   and answers reach only that frame (`replyScript`);
 * - nothing of the app is in it: no injected script or object, no tokens,
 *   no cookies of the app's own (incognito, no third-party cookies), no
 *   files or downloads, no camera, microphone or location, no new windows;
 * - the web views' data is emptied before it opens and after the last web
 *   view closes, as for web screens: another account's mini apps never see
 *   what this one's stored.
 */
function Host({
  miniApp,
  granted,
  path,
  conversationId,
  draft,
}: {
  miniApp: dev.MiniApp;
  granted: string[];
  path: string | undefined;
  conversationId: string;
  draft: boolean;
}) {
  const newest = useNewest();
  const titleOf = useTitleOf();
  const geolocationE2E = geolocationE2EConfig();
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const me = useMe();
  const web = useRef<WebView<object>>(null);
  const canGoBack = useRef(false);
  const quietUntil = useRef(0);
  const [cleared, setCleared] = useState(false);
  const [left, setLeft] = useState(false);
  const [reloads, setReloads] = useState(0);
  const [menu, setMenu] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  /** What the consent sheet lists: still there while it closes. */
  const [asked, setAsked] = useState<dev.ScopeInfo[]>([]);
  /** The call waiting now, for work that finishes later: it answers only that one. */
  const pending = useRef<Id | null>(null);
  /** A sheet's hand-over is on its way: the sheet cannot be closed under it. */
  const [busy, setBusy] = useState(false);
  const target = useShareTarget(conversationId);
  const origin = miniApp.origin;
  const requested = miniApp.scopes.map((scope) => scope.scope);
  const { src, launch } = opening({
    appId: miniApp.appId,
    apiUrl: API_URL,
    launchUrl: miniApp.launchUrl,
    cardPath: path,
    language: i18n.language,
    inConversation: Boolean(conversationId) && !target.isLoadingError && !notThere(target.error),
    granted,
  });

  // Nothing an earlier web view stored is there when this one loads; closing
  // it leaves nothing behind once no other web view is open.
  useEffect(() => {
    let current = true;
    void clearWebData().then(() => current && setCleared(true));
    const closed = webScreenOpened();
    return () => {
      current = false;
      closed();
    };
  }, []);

  // It is among the person's own from now on. A list that misses one is no reason to stop them.
  useEffect(() => {
    if (draft) return;
    asAccount(() => miniAppClient().openMiniApp({ appId: miniApp.appId })).then(
      () => {
        void queryClient.invalidateQueries({ queryKey: miniAppKeys.mine });
        void queryClient.invalidateQueries({ queryKey: miniAppKeys.app(miniApp.appId) });
      },
      () => undefined,
    );
  }, [draft, miniApp.appId, queryClient]);

  // Android's back button goes back in the mini app first.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!canGoBack.current) return false;
      web.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  const send = (response: Response) => web.current?.injectJavaScript(replyScript(response, origin));

  /**
   * An authorization code, handed to the approved origin only (`replyScript`), or the
   * question what the call still needs. `answered`: the person just did.
   */
  const authorize = async (
    id: Id,
    call: Extract<Call, { method: "authorize" }>,
    answered: boolean,
  ) => {
    const { scopes, codeChallenge } = call;
    const next = await authorizeMiniApp(
      () =>
        asAccount(() =>
          miniAppClient().authorizeMiniApp({ appId: miniApp.appId, scopes, codeChallenge, draft }),
        ),
      answered,
    );
    if (next.kind === "code") return send(answer(id, { code: next.code }));
    if (next.kind === "refuse") return send(refuse(id, next.code, next.message));
    // The server took a moment: another call may be before the person by now.
    const refusal = mayAsk({
      waiting: pending.current !== null,
      quietUntil: quietUntil.current,
      now: Date.now(),
    });
    if (refusal) return send(refuse(id, refusal.code, refusal.message));
    wait({ id, kind: "consent", scopes: next.scopes, call });
  };

  /**
   * The people handed to the mini app, as the server gives them out: the
   * mini app's own ID for each, never Tokuly's ID or handle.
   */
  const handOver = async (id: Id, userIds: string[], single: boolean) => {
    try {
      const answered = await asAccount(() =>
        miniAppClient().getMiniAppPeople({ appId: miniApp.appId, userIds, draft }),
      );
      if (!answered) return;
      const persons = answered.people.map(personOf);
      send(answer(id, single ? persons[0] : persons));
    } catch (error) {
      toast.error(errorMessage(error));
      send(refuse(id, "UNAVAILABLE", "the people could not be handed over"));
    }
  };

  /** Runs a call whose scope (if any) is granted. */
  const run = (id: Id, call: Call, answered = false) => {
    switch (call.method) {
      case "hello":
        return send(answer(id, launch));
      case "getProfile":
        return me?.user
          ? void handOver(id, [me.user.id], true)
          : send(refuse(id, "UNAVAILABLE", "not signed in"));
      case "pickFriends":
        return wait({ id, kind: "friends", max: call.max });
      case "shareCard":
        return wait({ id, kind: "share", card: call.card, clientId: randomUUID() });
      case "authorize":
        return void authorize(id, call, answered);
      case "close":
        send(answer(id, { closed: true }));
        router.back();
    }
  };

  const onMessage = ({ nativeEvent }: WebViewMessageEvent) => {
    const read = readBridgeMessage(nativeEvent, origin);
    if (!read) return;
    if ("error" in read) return send(refuse(read.id, read.error.code, read.error.message));
    const { id, call } = read;
    const step = admit(call, {
      requested,
      granted,
      inConversation: launch.inConversation,
      waiting: waiting !== null,
      quietUntil: quietUntil.current,
      now: Date.now(),
    });
    if (step.kind === "refuse") return send(refuse(id, step.code, step.message));
    if (step.kind === "ask")
      return wait({
        id,
        kind: "consent",
        scopes: miniApp.scopes.filter(({ scope }) => scope === step.scope),
        call,
      });
    run(id, call);
  };

  function wait(next: Waiting) {
    if (next.kind === "consent") setAsked(next.scopes);
    pending.current = next.id;
    setWaiting(next);
  }

  const settle = () => {
    pending.current = null;
    setWaiting(null);
  };

  /** Runs a hand-over; the sheet stays until it is done. */
  const handing = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } finally {
      setBusy(false);
    }
  };

  const cancel = (code: "CONSENT_DENIED" | "CANCELLED") => {
    // A "no" while a "yes" is on its way would answer twice.
    if (busy) return;
    if (waiting) send(refuse(waiting.id, code, "the person said no"));
    quietUntil.current = Date.now() + QUIET_AFTER_NO_MS;
    settle();
  };

  const grant = async () => {
    if (waiting?.kind !== "consent") return;
    const { id, call } = waiting;
    const scopes = waiting.scopes.map((scope) => scope.scope);
    try {
      const response = await asAccount(() =>
        miniAppClient().grantMiniApp(
          { appId: miniApp.appId, scopes, draft },
          { timeoutMs: HAND_OVER_TIMEOUT_MS },
        ),
      );
      if (!response) return;
      queryClient.setQueryData(miniAppKeys.app(miniApp.appId, draft), {
        miniApp,
        grantedScopes: response.grantedScopes,
        mine: !draft,
      });
      if (pending.current !== id) return;
      settle();
      run(id, call, true);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const pick = async (friends: common.UserSummary[]) => {
    if (waiting?.kind !== "friends") return;
    settle();
    await handOver(
      waiting.id,
      friends.map((friend) => friend.id),
      false,
    );
  };

  const share = async () => {
    if (waiting?.kind !== "share") return;
    const { id, card, clientId } = waiting;
    try {
      const sent = await asAccount(() =>
        messageClient().sendMessage(
          { conversationId, clientId, text: cardMessage(card, SERVER_URL, miniApp.appId) },
          { timeoutMs: HAND_OVER_TIMEOUT_MS },
        ),
      );
      if (!sent || pending.current !== id) return;
      send(answer(id, { shared: true }));
      settle();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const revoke = async () => {
    try {
      const revoked = await asAccount(() =>
        miniAppClient().revokeMiniAppGrant({ appId: miniApp.appId }),
      );
      if (!revoked) return;
      await queryClient.invalidateQueries({ queryKey: miniAppKeys.copies(miniApp.appId) });
      toast(t("miniApps.menu.revoked"));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  // Whatever took the page off its origin (a redirect or a form a platform
  // did not ask about, a question Android stopped waiting for after 250 ms,
  // a frame iOS mistook), it is not shown, and no answer goes there. Progress
  // too: iOS reports a start only for what it took for the main frame, and a
  // page that never finishes loading would never report the end.
  const onNavigation = (state: Pick<WebViewNavigation, "url" | "canGoBack">) => {
    canGoBack.current = state.canGoBack;
    if (state.url && state.url !== "about:blank" && !mayLoad({ url: state.url }, origin)) {
      web.current?.stopLoading();
      setLeft(true);
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-bg" testID="mini-app-screen">
      <ScreenHeader
        backTestID="mini-app-back"
        actions={
          <IconButton
            look="bar"
            testID="mini-app-menu"
            label={t("miniApps.menu.open")}
            onPress={() => setMenu(true)}
            icon={<MoreHorizontal size={22} color={colors.ink} />}
          />
        }
      >
        <AppIcon icon={miniApp.icon} name={miniApp.name} size={32} />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-black text-ink">
            {miniApp.name}
          </Text>
          <Text numberOfLines={1} className="text-[11px] font-bold text-ink-faint">
            {draft
              ? t("miniApps.draft", { origin: shownAddress(origin) })
              : t("miniApps.byline", {
                  handle: newest({ user: miniApp.developer }).user?.handle ?? "",
                })}
          </Text>
        </View>
      </ScreenHeader>

      {geolocationE2E.mode && (
        <Text
          testID="mini-app-geolocation-e2e-mode"
          className="bg-yellow-100 px-2 py-1 text-center text-xs font-bold text-black"
        >
          {geolocationE2E.mode}
        </Text>
      )}

      {left ? (
        <View className="flex-1 items-center justify-center gap-3 px-6" testID="mini-app-left">
          <Text className="text-center font-black text-ink">{t("miniApps.left")}</Text>
          <Button
            center
            variant="secondary"
            onPress={() => {
              setLeft(false);
              setReloads(reloads + 1);
            }}
          >
            {t("miniApps.menu.reload")}
          </Button>
        </View>
      ) : !cleared ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : (
        <MiniAppWebView
          key={reloads}
          ref={web}
          testID="mini-app-view"
          source={{ uri: src }}
          originWhitelist={["*"]}
          onShouldStartLoadWithRequest={(request) => mayLoad(request, origin)}
          // Android (the patch): the same rule, decided natively, so a redirect
          // within the origin never waits for JS; for a URL without a host,
          // which it leaves to JS, an answer later than 250 ms is a refusal
          // (the library would allow the load).
          pinnedOrigin={origin}
          refuseUnansweredLoads
          onNavigationStateChange={onNavigation}
          onLoadProgress={({ nativeEvent }) => onNavigation(nativeEvent)}
          onMessage={onMessage}
          injectedJavaScriptBeforeContentLoaded={
            geolocationE2E.nativeOnly ? undefined : denyMiniAppGeolocation
          }
          injectedJavaScriptBeforeContentLoadedForMainFrameOnly={false}
          incognito
          sharedCookiesEnabled={false}
          thirdPartyCookiesEnabled={false}
          cacheEnabled={false}
          setSupportMultipleWindows={false}
          javaScriptCanOpenWindowsAutomatically={false}
          allowFileAccess={false}
          allowFileAccessFromFileURLs={false}
          allowUniversalAccessFromFileURLs={false}
          allowsLinkPreview={false}
          geolocationEnabled={false}
          mediaCapturePermissionGrantType="deny"
          // Nothing is saved to the device, and no request leaves with the
          // site's cookies (the patch makes this hold on Android).
          onFileDownload={() => {}}
          mixedContentMode="never"
          webviewDebuggingEnabled={__DEV__}
          onContentProcessDidTerminate={() => setReloads((n) => n + 1)}
          onRenderProcessGone={() => setReloads((n) => n + 1)}
          startInLoadingState
          renderLoading={() => (
            <View className="absolute inset-0 items-center justify-center bg-bg">
              <ActivityIndicator color={colors.brand} />
            </View>
          )}
          style={{ flex: 1, backgroundColor: "#ffffff" }}
        />
      )}

      <ActionSheet
        visible={menu}
        title={miniApp.name}
        onClose={() => setMenu(false)}
        actions={[
          {
            key: "mini-app-reload",
            label: t("miniApps.menu.reload"),
            onPress: () => {
              setLeft(false);
              setReloads(reloads + 1);
            },
          },
          ...(launch.grantedScopes.length > 0
            ? [
                {
                  key: "mini-app-revoke",
                  label: t("miniApps.menu.revoke"),
                  destructive: true,
                  onPress: () => void revoke(),
                },
              ]
            : []),
          // Nobody but its developer sees a draft.
          ...(draft
            ? []
            : [
                {
                  key: "mini-app-report",
                  label: t("miniApps.menu.report"),
                  destructive: true,
                  onPress: () => setReporting(true),
                },
              ]),
        ]}
      />
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.APP, id: miniApp.appId } : null}
        onClose={() => setReporting(false)}
      />
      <ConsentSheet
        visible={waiting?.kind === "consent"}
        miniApp={miniApp}
        scopes={asked}
        busy={busy}
        onAllow={() => void handing(grant)}
        onDeny={() => cancel("CONSENT_DENIED")}
      />
      <FriendsSheet
        visible={waiting?.kind === "friends"}
        miniAppName={miniApp.name}
        max={waiting?.kind === "friends" ? waiting.max : 1}
        onPick={pick}
        onCancel={() => cancel("CANCELLED")}
      />
      <ShareSheet
        visible={waiting?.kind === "share"}
        miniApp={miniApp}
        card={waiting?.kind === "share" ? waiting.card : undefined}
        to={target.data && me?.user ? titleOf(target.data, me.user.id) : ""}
        busy={busy}
        onShare={() => void handing(share)}
        onCancel={() => cancel("CANCELLED")}
      />
    </SafeAreaView>
  );
}
