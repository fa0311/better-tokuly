import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { common, forAdults, notThere } from "@tokuly/api";
import { storeCreated } from "@tokuly/core/chat";
import { shownAddress } from "@tokuly/core/hosts";
import {
  type Asked,
  admit,
  authorizeMiniApp,
  HAND_OVER_TIMEOUT_MS,
  handPosition,
  mayAsk,
  miniAppHref,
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
import { isAppPath } from "@tokuly/core/search";
import { rereadCoins } from "@tokuly/core/wallet";
import type { Call, Card } from "@tokuly/miniapp/protocol";
import { Flag, Info, MoreHorizontal, RotateCw, ShieldOff } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useNameOf, useNewest } from "#/components/identity";
import { askPermission } from "#/components/permission";
import { LogoMark } from "#/components/ui/logo";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { OfflineInstead } from "#/components/ui/offline-line";
import { HeaderActions, HeaderButton, PageHeader } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { ReportDialog } from "#/features/engagement";
import { API_PATH } from "#/lib/api";
import { errorMessage, useErrorWords } from "#/lib/errors";
import { callOnLeave } from "#/lib/leaving-call";
import { currentPosition, permissionState, requestPermission } from "#/lib/permissions";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe, useSessionRead, useSessionStatus } from "#/stores/session";
import {
  conversationName,
  type dev,
  messageClient,
  miniAppClient,
  NS,
  paymentClient,
  useConversation,
  useMiniApp,
} from "./api";
import { AppIcon } from "./app-icon";
import { listenToFrame, reply } from "./bridge";
import { PaymentSheet } from "./payment-sheet";
import { ConsentSheet, FriendsSheet, PositionSheet, ShareSheet } from "./sheets";

/** What the page reads from its address (`miniAppHref`). */
export interface MiniAppSearch {
  /** A card's path on the mini app's origin. */
  p?: string;
  /** The conversation it was opened from. */
  c?: string;
  /** The page of Tokuly it was opened from, where that was no conversation. */
  b?: string;
  /** The caller's own draft instead of the approved copy, in developer mode. */
  draft?: 1;
  /** The origin of the copy opened, which the page's policy lets it frame. */
  o?: string;
}

/** A call that waits for the person. */
type Waiting =
  | { asked: Asked; kind: "consent"; scopes: dev.ScopeInfo[] }
  | { asked: Asked; kind: "friends"; max: number }
  /** `clientId` is the message's, made once: a retry after a lost answer posts it once. */
  | { asked: Asked; kind: "share"; card: Card; clientId: string }
  | { asked: Asked; kind: "position" }
  /** From the call on: its sheet opens once the server answered (`paying`). */
  | { asked: Asked; kind: "pay" };

/**
 * `/miniapps/<id>`: runs an approved mini app, or with `draft=1` the
 * developer their own draft, in a sandboxed frame, with
 * Tokuly's bar above it, and answers its bridge calls (`docs/develop/miniapps.md`).
 */
export function MiniAppScreen({ appId, search }: { appId: string; search: MiniAppSearch }) {
  const { t } = useTranslation(NS);
  const errorWords = useErrorWords();
  const status = useSessionStatus();
  const session = useSessionRead();
  const query = useMiniApp(status === "signedIn" ? appId : "", Boolean(search.draft));

  if (status === "unknown" || (status === "signedIn" && query.isPending))
    return (
      <div className="grid h-dvh place-items-center bg-bg">
        <NotRead
          query={status === "unknown" ? session : query}
          loading={<LogoMark className="size-20 animate-float" />}
        />
      </div>
    );
  if (status === "signedOut")
    return (
      <Problem title={t("signIn.title")} body={t("signIn.body")}>
        <Link
          to="/login"
          search={{
            redirect: miniAppHref(appId, {
              path: search.p,
              conversationId: search.c,
              from: search.b,
              draft: Boolean(search.draft),
            }),
          }}
          className="pressable sticker inline-flex h-12 items-center justify-center rounded-full bg-brand px-6 font-black text-on-brand"
        >
          {t("signIn.login")}
        </Link>
      </Problem>
    );
  const miniApp = query.data?.miniApp;
  if (!miniApp) {
    const back = search.c || search.b || search.draft ? wayBack(appId, search) : "/miniapps";
    if (forAdults(query.error))
      return <Problem title={errorWords.message(query.error, { namespace: NS })} back={back} />;
    return (
      <div className="grid h-dvh place-items-center content-center bg-bg px-6">
        <NotRead query={query} namespace={NS} />
        <Back to={back} />
      </div>
    );
  }
  return (
    <Frame
      miniApp={miniApp}
      granted={query.data?.grantedScopes ?? []}
      search={search}
      key={miniApp.launchUrl}
    />
  );
}

/** Where a mini app was opened from: a draft from its developer's page, any other from a chat, the page with its card, or its own page. */
function wayBack(appId: string, { c, b, draft }: MiniAppSearch): string {
  if (draft) return `/developers/apps/${appId}`;
  if (c) return `/chat/${c}`;
  return b && isAppPath(b) ? b : miniAppPageHref(appId);
}

function Frame({
  miniApp,
  granted,
  search,
}: {
  miniApp: dev.MiniApp;
  granted: string[];
  search: MiniAppSearch;
}) {
  const newest = useNewest();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation([NS, "wallet", "places"]);
  const queryClient = useQueryClient();
  const me = useMe();
  const frame = useRef<HTMLIFrameElement>(null);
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
  const [reloads, setReloads] = useState(0);
  const [reporting, setReporting] = useState(false);
  const quietUntil = useRef(0);
  const conversationId = search.c ?? "";
  // Where a card goes; one the person cannot see is no conversation at all.
  // Unread is quiet: sending a card says for itself what stopped it.
  const conversation = useConversation(conversationId);
  const draft = Boolean(search.draft);
  const back = wayBack(miniApp.appId, search);
  // The address names the origin the page's policy allows; the frame shows
  // only what the API approved. When they differ, the address is corrected.
  const misnamed = search.o !== miniApp.origin;
  useEffect(() => {
    if (misnamed)
      window.location.replace(
        miniAppHref(miniApp.appId, {
          path: search.p,
          conversationId,
          from: search.b,
          draft,
          origin: miniApp.origin,
        }),
      );
  }, [misnamed, miniApp.appId, miniApp.origin, search.p, search.b, conversationId, draft]);
  // It is among the person's own from now on. A list that misses one is no reason to stop them.
  useEffect(() => {
    if (misnamed || draft) return;
    miniAppClient()
      .openMiniApp({ appId: miniApp.appId })
      .catch(() => undefined);
  }, [misnamed, draft, miniApp.appId]);

  const requested = miniApp.scopes.map((scope) => scope.scope);
  const { src, launch } = opening({
    appId: miniApp.appId,
    apiUrl: `${window.location.origin}${API_PATH}`,
    launchUrl: miniApp.launchUrl,
    cardPath: search.p,
    language: i18n.language,
    inConversation: Boolean(conversationId) && !notThere(conversation.error),
    granted,
  });

  /** What the page in the frame asks; what another page asked before it is not answered to it. */
  const [calls] = useState(() =>
    pageCalls((response) => {
      if (frame.current) reply(frame.current, response);
    }),
  );

  /**
   * The people handed to the mini app, as the server gives them out: the
   * mini app's own ID for each, never Tokuly's ID or handle.
   */
  const handOver = async (asked: Asked, userIds: string[], single: boolean) => {
    try {
      const { people } = await miniAppClient().getMiniAppPeople({
        appId: miniApp.appId,
        userIds,
        draft,
      });
      const persons = people.map(personOf);
      asked.answer(single ? persons[0] : persons);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
      asked.refuse("UNAVAILABLE", "the people could not be handed over");
    }
  };

  /**
   * An authorization code, handed to the approved origin only (`reply`), or the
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
        miniAppClient().authorizeMiniApp({ appId: miniApp.appId, scopes, codeChallenge, draft }),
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
        return wait({ asked, kind: "share", card: call.card, clientId: crypto.randomUUID() });
      case "getCurrentPosition":
        return wait({ asked, kind: "position" });
      case "authorize":
        return void authorize(asked, call, answered);
      case "pay":
        return pay(asked, call, answered);
      case "close":
        asked.answer({ closed: true });
        window.location.assign(back);
    }
  };

  const onCall = (asked: Asked) => {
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
  const latest = useRef(onCall);
  useEffect(() => {
    latest.current = onCall;
  });
  // A reload is a new frame element to listen to.
  useEffect(() => {
    const element = frame.current;
    if (!element || misnamed || reloads < 0) return;
    let told = false;
    return listenToFrame(
      element,
      (id, call) => latest.current(calls.asked(id, call)),
      (code) => {
        // Its page shows whatever it makes of the refusal: Tokuly says once what is wrong.
        if (code !== "PROTOCOL_MISMATCH" || told) return;
        told = true;
        say(MINIAPPS_ANSWERS, "mismatch");
      },
    );
  }, [misnamed, reloads, calls]);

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
            await paymentClient().requestAppPayment(
              {
                appId: miniApp.appId,
                amount: BigInt(call.amount),
                title: call.title,
                reference: call.reference,
                idempotencyKey: call.idempotencyKey,
                draft,
              },
              limit,
            )
          ).payment,
        confirm: async (id) => (await paymentClient().confirmAppPayment({ id }, limit)).payment,
        decline: async (id, leaving) =>
          leaving
            ? callOnLeave(
                "tokuly.dev.v1.AppPaymentService/DeclineAppPayment",
                JSON.stringify({ id }),
              )
            : paymentClient().declineAppPayment({ id }, limit),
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
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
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

  const grant = async () => {
    if (waiting?.kind !== "consent") return;
    const { asked } = waiting;
    const scopes = waiting.scopes.map((scope) => scope.scope);
    try {
      const response = await miniAppClient().grantMiniApp(
        { appId: miniApp.appId, scopes, draft },
        { timeoutMs: HAND_OVER_TIMEOUT_MS },
      );
      queryClient.setQueryData(miniAppKeys.app(miniApp.appId, draft), {
        miniApp,
        grantedScopes: response.grantedScopes,
        mine: !draft,
      });
      if (pending.current !== asked) return;
      settle();
      run(asked, true);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    }
  };

  const shareCard = async () => {
    if (waiting?.kind !== "share") return;
    const { asked, card, clientId } = waiting;
    try {
      const { message } = await messageClient().sendMessage(
        {
          conversationId,
          clientId,
          miniAppCard: postedCard(card, miniApp.appId),
        },
        { timeoutMs: HAND_OVER_TIMEOUT_MS },
      );
      if (message) storeCreated(queryClient, message);
      if (pending.current !== asked) return;
      asked.answer({ shared: true });
      settle();
      say(MINIAPPS_ANSWERS, "share.done");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    }
  };

  /** One reading, from this page: the frame itself is allowed none (`allow=""`). */
  const givePosition = async () => {
    if (waiting?.kind !== "position") return;
    const { asked } = waiting;
    await handPosition(asked, {
      // The sheet has said what it is for: a browser that was never asked prompts at once.
      allowed: async () =>
        (await permissionState("location")) === "ask"
          ? (await requestPermission("location")) === "granted"
          : askPermission("location", { fallback: t("position.without") }),
      read: async () => {
        const { coords, timestamp } = await currentPosition({
          enableHighAccuracy: true,
          maximumAge: 30_000,
          timeout: HAND_OVER_TIMEOUT_MS,
        });
        const { latitude, longitude, accuracy } = coords;
        return { latitude, longitude, accuracy, timestamp };
      },
      unknown: () => say(MINIAPPS_ANSWERS, "places:editor.noPosition"),
    });
    if (pending.current === asked) settle();
  };

  const cancel = (code: "CONSENT_DENIED" | "CANCELLED") => {
    // A "no" while a "yes" is on its way would answer twice.
    if (busy) return;
    waiting?.asked.refuse(code, "the person said no");
    quietUntil.current = Date.now() + QUIET_AFTER_NO_MS;
    settle();
  };

  const revoke = async () => {
    try {
      await miniAppClient().revokeMiniAppGrant({ appId: miniApp.appId });
      await queryClient.invalidateQueries({ queryKey: miniAppKeys.copies(miniApp.appId) });
      say(MINIAPPS_ANSWERS, "menu.revoked");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    }
  };

  return (
    <div className="flex h-dvh flex-col bg-bg sm:items-center sm:justify-center sm:p-6">
      <div className="flex min-h-0 w-full flex-1 flex-col sm:sticker-lg sm:max-h-[52rem] sm:max-w-md sm:overflow-hidden sm:rounded-[2rem]">
        <PageHeader
          sticky={false}
          width="full"
          // Out of the mini app's page for good: a document load, not a route change.
          back={{ to: back, reloadDocument: true }}
          heading={
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <AppIcon icon={miniApp.icon} name={miniApp.name} className="size-8 rounded-lg" />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate font-black">
                  <EmojiText text={miniApp.name} />
                </p>
                <OfflineInstead>
                  <p className="truncate text-[11px] font-bold text-ink-faint">
                    {draft
                      ? t("draft", { origin: shownAddress(miniApp.origin) })
                      : t("byline", {
                          handle: newest({ user: miniApp.developer }).user?.handle ?? "",
                        })}
                  </p>
                </OfflineInstead>
              </div>
            </div>
          }
          actions={
            <HeaderActions>
              <Menu
                title={miniApp.name}
                trigger={
                  <HeaderButton label={t("menu.open")}>
                    <MoreHorizontal className="size-5" />
                  </HeaderButton>
                }
                actions={[
                  // Nobody but its developer sees a draft: it has no page.
                  ...(draft
                    ? []
                    : [
                        {
                          label: t("menu.about"),
                          icon: <Info className="size-4" />,
                          onSelect: () => window.location.assign(miniAppPageHref(miniApp.appId)),
                        },
                      ]),
                  {
                    label: t("menu.reload"),
                    icon: <RotateCw className="size-4" />,
                    onSelect: () => {
                      calls.left();
                      dropGone();
                      setReloads(reloads + 1);
                    },
                  },
                  {
                    label: t("menu.revoke"),
                    icon: <ShieldOff className="size-4" />,
                    danger: true,
                    disabled: launch.grantedScopes.length === 0,
                    onSelect: () => void revoke(),
                  },
                  // Nor is there anybody to report it to.
                  ...(draft
                    ? []
                    : [
                        {
                          label: t("menu.report"),
                          icon: <Flag className="size-4" />,
                          danger: true,
                          onSelect: () => setReporting(true),
                        },
                      ]),
                ]}
              />
            </HeaderActions>
          }
        />
        {misnamed ? (
          <div className="grid flex-1 place-items-center">
            <LogoMark className="size-16 animate-float" />
          </div>
        ) : (
          <iframe
            key={reloads}
            ref={frame}
            src={src}
            title={miniApp.name}
            // Scripts and forms only: an opaque origin (no cookies or storage of
            // this site), no top navigation, no pop-ups, no dialogs.
            sandbox="allow-scripts allow-forms"
            allow=""
            // The SDK learns which Tokuly framed it from the referrer's origin.
            referrerPolicy="origin"
            className="min-h-0 w-full flex-1 border-0 bg-white"
            data-testid="mini-app-frame"
            onLoad={() => {
              calls.loaded();
              dropGone();
            }}
          />
        )}
      </div>

      <ReportDialog
        subject={{ type: common.SubjectType.APP, id: miniApp.appId }}
        open={reporting}
        onOpenChange={setReporting}
        label={miniApp.name}
      />
      <ConsentSheet
        open={waiting?.kind === "consent"}
        miniApp={miniApp}
        scopes={asked}
        busy={busy}
        onAllow={() => void handing(grant)}
        onDeny={() => cancel("CONSENT_DENIED")}
      />
      <FriendsSheet
        open={waiting?.kind === "friends"}
        miniAppName={miniApp.name}
        max={waiting?.kind === "friends" ? waiting.max : 1}
        onPick={(friends: common.UserSummary[]) => {
          if (waiting)
            void handOver(
              waiting.asked,
              friends.map((friend) => friend.id),
              false,
            );
          settle();
        }}
        onCancel={() => cancel("CANCELLED")}
      />
      <ShareSheet
        open={waiting?.kind === "share"}
        miniApp={miniApp}
        card={waiting?.kind === "share" ? waiting.card : undefined}
        to={conversationName(i18n.language, conversation.data, me?.user?.id, nameOf)}
        unread={notRead(conversation) && <NotRead query={conversation} loading={null} compact />}
        busy={busy}
        onShare={() => void handing(shareCard)}
        onCancel={() => cancel("CANCELLED")}
      />
      <PositionSheet
        open={waiting?.kind === "position"}
        miniApp={miniApp}
        busy={busy}
        onGive={() => void handing(givePosition)}
        onDeny={() => cancel("CONSENT_DENIED")}
      />
      <PaymentSheet
        open={payOpen}
        miniApp={miniApp}
        paying={paying}
        onPay={() => void payment.current?.confirm()}
        onClose={(short) => {
          if (paying?.confirming) return;
          quietUntil.current = Date.now() + QUIET_AFTER_NO_MS;
          void payment.current?.close(short);
        }}
      />
    </div>
  );
}

function Problem({
  title,
  body,
  back,
  children,
}: {
  title: string;
  body?: string;
  back?: string;
  children?: ReactNode;
}) {
  return (
    <div className="grid h-dvh place-items-center bg-bg px-6">
      <div className="flex max-w-sm flex-col items-center gap-3 text-center">
        <LogoMark className="size-16" />
        <h1 className="text-xl font-black">{title}</h1>
        {body && <p className="text-sm leading-relaxed text-ink-soft">{body}</p>}
        {children ?? <Back to={back} />}
      </div>
    </div>
  );
}

function Back({ to }: { to?: string }) {
  const { t } = useTranslation(NS);
  return (
    <a
      href={to}
      className="pressable sticker inline-flex h-11 items-center rounded-full bg-surface px-5 font-black"
    >
      {t("back")}
    </a>
  );
}
