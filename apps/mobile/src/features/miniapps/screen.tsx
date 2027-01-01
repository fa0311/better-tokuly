import { useQueryClient } from "@tanstack/react-query";
import { common, forAdults } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import {
  type Asked,
  admit,
  authorizeMiniApp,
  HAND_OVER_TIMEOUT_MS,
  handPosition,
  type MiniAppPlace,
  mayAsk,
  miniAppKeys,
  miniAppPageHref,
  opening,
  type PaymentSheet as Paying,
  type Payment,
  pageCalls,
  personOf,
  postedCard,
  QUIET_AFTER_NO_MS,
  startPayment,
} from "@tokuly/core/miniapps";
import { MINIAPPS_ANSWERS } from "@tokuly/core/miniapps/answers";
import { rereadCoins } from "@tokuly/core/wallet";
import { type Call, type Card, refuse } from "@tokuly/miniapp/protocol";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { Flag, Info, MoreHorizontal, RotateCw, ShieldOff } from "lucide-react-native";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, BackHandler, Platform, StyleSheet, Text, View } from "react-native";
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from "react-native-webview";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { useNewest } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { useOnline } from "#/components/offline-note";
import { EmptyState, NotRead } from "#/components/page";
import { askPermission } from "#/components/permission";
import { SafeAreaView } from "#/components/safe-area";
import { goBack, ScreenHeader } from "#/components/screen-header";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { webScreenOpened } from "#/features/web/open-screens";
import { API_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useScreenInFront } from "#/lib/screen-in-front";
import { useTheme } from "#/lib/theme";
import { positionSoon } from "#/platform/location";
import { permissionState, requestPermission } from "#/platform/permissions";
import { clearWebData } from "#/platform/web-data";
import { type dev, miniAppClient, paymentClient, useMiniApp } from "./api";
import { mayLoad, readBridgeMessage, replyScript } from "./bridge";
import { AppIcon } from "./parts";
import { PaymentSheet } from "./payment-sheet";
import { ConsentSheet, FriendsSheet, PositionSheet, ShareSheet } from "./sheets";
import { type Target, useTarget } from "./target";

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
  | { asked: Asked; kind: "consent"; scopes: dev.ScopeInfo[] }
  | { asked: Asked; kind: "friends"; max: number }
  /** `clientId` is the card's, made once: a chat posts it once however often it is sent. */
  | { asked: Asked; kind: "share"; card: Card; clientId: string }
  | { asked: Asked; kind: "position" }
  /** From the call on: its sheet opens once the server answered (`paying`). */
  | { asked: Asked; kind: "pay" };

/**
 * `/miniapps/<id>`: an approved mini app in a web view under Tokuly's bar,
 * answering its bridge calls (`docs/develop/miniapps.md`). `path` is a card's page on
 * its origin; `place` the conversation or the thread it was opened from, where a
 * card goes.
 */
export function MiniAppScreen({
  appId,
  path,
  place,
  draft = false,
}: {
  appId: string;
  path?: string;
  place?: MiniAppPlace;
  /** The person's own draft instead of the approved copy, in developer mode. */
  draft?: boolean;
}) {
  const { t } = useTranslation(["miniapps", "mobile"]);
  const { colors } = useTheme();
  const query = useMiniApp(appId, draft);
  const target = useTarget(place);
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
            <NotRead query={query} />
          )}
          <Button center variant="secondary" onPress={() => goBack()}>
            {t("back")}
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
      target={target}
      draft={draft}
    />
  );
}

/** Over the web view whose page did not load, in its place and size. It loads again by itself once back online. */
function PageFailed({ reason, onRetry }: { reason?: string; onRetry: () => void }) {
  const { t } = useTranslation(["mobile", "common"]);
  const online = useOnline();
  const again = useEffectEvent(onRetry);
  const wasOnline = useRef(online);
  useEffect(() => {
    if (online && !wasOnline.current) again();
    wasOnline.current = online;
  }, [online]);
  return (
    <View
      testID="mini-app-failed"
      style={StyleSheet.absoluteFill}
      className="items-center justify-center bg-bg"
    >
      <EmptyState
        alert
        emoji={online ? "😵‍💫" : "📡"}
        title={online ? t("mobile:miniApps.notLoaded") : t("common:state.offline")}
        body={online ? reason : t("common:state.offlineBody")}
        action={
          <Button variant="secondary" testID="mini-app-retry" onPress={onRetry}>
            {t("common:actions.retry")}
          </Button>
        }
      />
    </View>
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
  target,
  draft,
}: {
  miniApp: dev.MiniApp;
  granted: string[];
  path: string | undefined;
  target: Target | undefined;
  draft: boolean;
}) {
  const newest = useNewest();
  const draw = useEmojiText();
  const geolocationE2E = geolocationE2EConfig();
  const { t } = useTranslation(["miniapps", "mobile"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const me = useMe();
  const web = useRef<WebView<object>>(null);
  const canGoBack = useRef(false);
  const quietUntil = useRef(0);
  const [cleared, setCleared] = useState(false);
  const [left, setLeft] = useState(false);
  const [reloads, setReloads] = useState(0);
  /** The load whose mini app was said to be of another version. */
  const toldOf = useRef(-1);
  const [menu, setMenu] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  /** What the consent sheet lists: still there while it closes. */
  const [asked, setAsked] = useState<dev.ScopeInfo[]>([]);
  /** The call waiting now, for work that finishes later: it answers only that one. */
  const pending = useRef<Asked | null>(null);
  /** The payment before the person, and what its sheet shows: still there while it closes. */
  const payment = useRef<Payment | null>(null);
  const [paying, setPaying] = useState<Paying>();
  const [payOpen, setPayOpen] = useState(false);
  /** A sheet's hand-over is on its way: the sheet cannot be closed under it. */
  const [busy, setBusy] = useState(false);
  const origin = miniApp.origin;
  const requested = miniApp.scopes.map((scope) => scope.scope);
  const { src, launch } = opening({
    appId: miniApp.appId,
    apiUrl: API_URL,
    launchUrl: miniApp.launchUrl,
    cardPath: path,
    language: i18n.language,
    inConversation: target?.mayPost ?? false,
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

  // Android's back button goes back in the mini app first, unless another screen covers it.
  const inFront = useScreenInFront();
  useEffect(() => {
    if (!inFront) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!canGoBack.current) return false;
      web.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, [inFront]);

  /** What the page in the web view asks; what another page asked before it is not answered to it. */
  const [calls] = useState(() =>
    pageCalls((response) => web.current?.injectJavaScript(replyScript(response, origin))),
  );

  /**
   * An authorization code, handed to the approved origin only (`replyScript`), or the
   * question what the call still needs. `answered`: the person just did.
   */
  const authorize = async (
    asked: Asked,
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
    if (next.kind === "code") return asked.answer({ code: next.code });
    if (next.kind === "refuse") return asked.refuse(next.code, next.message);
    if (asked.gone()) return;
    // The server took a moment: another call may be before the person by now.
    const refusal = mayAsk({
      waiting: pending.current !== null,
      quietUntil: quietUntil.current,
      now: Date.now(),
    });
    if (refusal) return asked.refuse(refusal.code, refusal.message);
    wait({ asked, kind: "consent", scopes: next.scopes });
  };

  /**
   * The people handed to the mini app, as the server gives them out: the
   * mini app's own ID for each, never Tokuly's ID or handle.
   */
  const handOver = async (asked: Asked, userIds: string[], single: boolean) => {
    try {
      const answered = await asAccount(() =>
        miniAppClient().getMiniAppPeople({ appId: miniApp.appId, userIds, draft }),
      );
      if (!answered) return;
      const persons = answered.people.map(personOf);
      asked.answer(single ? persons[0] : persons);
    } catch (error) {
      toast.error(errorMessage(error));
      asked.refuse("UNAVAILABLE", "the people could not be handed over");
    }
  };

  /** Runs a call whose scope (if any) is granted. */
  const run = (asked: Asked, answered = false) => {
    const { call } = asked;
    switch (call.method) {
      case "hello":
        return asked.answer(launch);
      case "getProfile":
        return me?.user
          ? void handOver(asked, [me.user.id], true)
          : asked.refuse("UNAVAILABLE", "not signed in");
      case "pickFriends":
        return wait({ asked, kind: "friends", max: call.max });
      case "shareCard":
        return wait({ asked, kind: "share", card: call.card, clientId: randomUUID() });
      case "getCurrentPosition":
        return wait({ asked, kind: "position" });
      case "authorize":
        return void authorize(asked, call, answered);
      case "pay":
        return pay(asked, call, answered);
      case "close":
        asked.answer({ closed: true });
        goBack();
    }
  };

  const onMessage = ({ nativeEvent }: WebViewMessageEvent) => {
    const read = readBridgeMessage(nativeEvent, origin);
    if (!read) return;
    if ("error" in read) {
      const { id, error } = read;
      web.current?.injectJavaScript(replyScript(refuse(id, error.code, error.message), origin));
      // Its page shows whatever it makes of the refusal: Tokuly says once what is wrong.
      if (error.code === "PROTOCOL_MISMATCH" && toldOf.current !== reloads) {
        toldOf.current = reloads;
        say(MINIAPPS_ANSWERS, "mismatch");
      }
      return;
    }
    const asked = calls.asked(read.id, read.call);
    const step = admit(asked.call, {
      requested,
      granted,
      inConversation: launch.inConversation,
      waiting: pending.current !== null,
      quietUntil: quietUntil.current,
      now: Date.now(),
    });
    if (step.kind === "refuse") return asked.refuse(step.code, step.message);
    if (step.kind === "ask") return askFor(asked, step.scope);
    run(asked);
  };

  function askFor(asked: Asked, wanted: string) {
    wait({
      asked,
      kind: "consent",
      scopes: miniApp.scopes.filter(({ scope }) => scope === wanted),
    });
  }

  /** A payment, from the request to the answer (`startPayment`): no other call is before the person meanwhile. */
  function pay(asked: Asked, call: Extract<Call, { method: "pay" }>, consented: boolean) {
    const limit = { timeoutMs: HAND_OVER_TIMEOUT_MS };
    wait({ asked, kind: "pay" });
    payment.current = startPayment(
      asked,
      {
        request: async () =>
          (
            await asAccount(() =>
              paymentClient().requestAppPayment(
                {
                  appId: miniApp.appId,
                  amount: BigInt(call.amount),
                  title: call.title,
                  reference: call.reference,
                  idempotencyKey: call.idempotencyKey,
                  draft,
                },
                limit,
              ),
            )
          )?.payment,
        confirm: async (id) =>
          (await asAccount(() => paymentClient().confirmAppPayment({ id }, limit)))?.payment,
        decline: (id) => asAccount(() => paymentClient().declineAppPayment({ id }, limit)),
        show: (sheet) => {
          setPayOpen(sheet !== undefined);
          if (sheet) setPaying(sheet);
        },
        askConsent: () => {
          payment.current = null;
          askFor(asked, "wallet:write");
        },
        paid: (trial) => {
          if (!trial) rereadCoins(queryClient);
          say(MINIAPPS_ANSWERS, trial ? "wallet:appPayment.trial.paid" : "wallet:appPayment.paid");
        },
        ended: () => {
          payment.current = null;
          settle();
        },
      },
      consented,
    );
  }

  /** Another page is in the frame: what the last one asked is over, its sheet too. */
  const dropGone = () => {
    if (!pending.current?.gone()) return;
    if (payment.current) void payment.current.leave();
    else settle();
  };

  // The mini app is closed: a payment nobody confirmed is not left open behind it.
  useEffect(() => {
    const leave = () => void payment.current?.leave();
    return leave;
  }, []);

  function wait(next: Waiting) {
    if (next.kind === "consent") setAsked(next.scopes);
    pending.current = next.asked;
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
    waiting?.asked.refuse(code, "the person said no");
    quietUntil.current = Date.now() + QUIET_AFTER_NO_MS;
    settle();
  };

  const grant = async () => {
    if (waiting?.kind !== "consent") return;
    const { asked } = waiting;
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
      if (pending.current !== asked) return;
      settle();
      run(asked, true);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const pick = async (friends: common.UserSummary[]) => {
    if (waiting?.kind !== "friends") return;
    settle();
    await handOver(
      waiting.asked,
      friends.map((friend) => friend.id),
      false,
    );
  };

  const share = async () => {
    if (waiting?.kind !== "share" || !target) return;
    const { asked, card, clientId } = waiting;
    try {
      const saysSo = await target.post(postedCard(card, miniApp.appId), clientId);
      if (!saysSo) return;
      if (pending.current !== asked) return;
      asked.answer({ shared: true });
      settle();
      saysSo();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  /** One reading, by the app: the web view itself is given none. */
  const givePosition = async () => {
    if (waiting?.kind !== "position") return;
    const { asked } = waiting;
    await handPosition(asked, {
      // The sheet has said what it is for: a system that was never asked prompts at once.
      allowed: async () =>
        (await permissionState("location")) === "ask"
          ? (await requestPermission("location")) === "granted"
          : askPermission("location", { fallback: t("position.without") }),
      read: async () => {
        const fix = await positionSoon({ precise: true });
        if (!fix) return undefined;
        return {
          latitude: fix.lat,
          longitude: fix.lng,
          accuracy: fix.accuracyMeters,
          timestamp: fix.recordedAt,
        };
      },
      unknown: () => say(MINIAPPS_ANSWERS, "places:editor.noPosition"),
    });
    if (pending.current === asked) settle();
  };

  const revoke = async () => {
    try {
      const revoked = await asAccount(() =>
        miniAppClient().revokeMiniAppGrant({ appId: miniApp.appId }),
      );
      if (!revoked) return;
      await queryClient.invalidateQueries({ queryKey: miniAppKeys.copies(miniApp.appId) });
      say(MINIAPPS_ANSWERS, "menu.revoked");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  /** The page goes: a link in it, a reload, a process that ended. */
  const onLeft = () => {
    calls.left();
    dropGone();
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
            label={t("menu.open")}
            onPress={() => setMenu(true)}
            icon={<MoreHorizontal size={22} color={colors.ink} />}
          />
        }
      >
        <AppIcon icon={miniApp.icon} name={miniApp.name} size={32} />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-black text-ink">
            {draw(miniApp.name, 18)}
          </Text>
          <Text numberOfLines={1} className="text-[11px] font-bold text-ink-faint">
            {draft
              ? t("draft", { origin: shownAddress(origin) })
              : t("byline", {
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
          <Text className="text-center font-black text-ink">{t("mobile:miniApps.left")}</Text>
          <Button
            center
            variant="secondary"
            onPress={() => {
              setLeft(false);
              setReloads(reloads + 1);
            }}
          >
            {t("menu.reload")}
          </Button>
        </View>
      ) : !cleared ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : (
        <KeyboardAvoidingView className="flex-1">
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
            onLoadStart={onLeft}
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
            renderError={(_domain, _code, description) => (
              <PageFailed
                // Its developer reads the web view's own reason too: it says what to mend.
                reason={
                  draft || (me?.user && miniApp.developer?.id === me.user.id)
                    ? description
                    : undefined
                }
                onRetry={() => setReloads((n) => n + 1)}
              />
            )}
            style={{ flex: 1, backgroundColor: "#ffffff" }}
          />
        </KeyboardAvoidingView>
      )}

      <ActionSheet
        visible={menu}
        title={miniApp.name}
        onClose={() => setMenu(false)}
        actions={[
          // Nobody but its developer sees a draft: it has no page.
          ...(draft
            ? []
            : [
                {
                  key: "mini-app-about",
                  label: t("menu.about"),
                  icon: <Info size={20} color={colors.ink} />,
                  onPress: () => router.push(miniAppPageHref(miniApp.appId) as never),
                },
              ]),
          {
            key: "mini-app-reload",
            label: t("menu.reload"),
            icon: <RotateCw size={20} color={colors.ink} />,
            onPress: () => {
              setLeft(false);
              setReloads(reloads + 1);
            },
          },
          {
            key: "mini-app-revoke",
            label: t("menu.revoke"),
            icon: <ShieldOff size={20} color={colors["word-danger"]} />,
            destructive: true,
            disabled: launch.grantedScopes.length === 0,
            onPress: () => void revoke(),
          },
          // Nor is there anybody to report it to.
          ...(draft
            ? []
            : [
                {
                  key: "mini-app-report",
                  label: t("menu.report"),
                  icon: <Flag size={20} color={colors["word-danger"]} />,
                  destructive: true,
                  onPress: () => setReporting(true),
                },
              ]),
        ]}
      />
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.APP, id: miniApp.appId } : null}
        label={miniApp.name}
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
        to={target}
        busy={busy}
        onShare={() => void handing(share)}
        onCancel={() => cancel("CANCELLED")}
      />
      <PositionSheet
        visible={waiting?.kind === "position"}
        miniApp={miniApp}
        busy={busy}
        onGive={() => void handing(givePosition)}
        onDeny={() => cancel("CONSENT_DENIED")}
      />
      <PaymentSheet
        visible={payOpen}
        miniApp={miniApp}
        paying={paying}
        onPay={() => void payment.current?.confirm()}
        onClose={(short) => {
          if (paying?.confirming) return;
          quietUntil.current = Date.now() + QUIET_AFTER_NO_MS;
          void payment.current?.close(short);
        }}
      />
    </SafeAreaView>
  );
}
