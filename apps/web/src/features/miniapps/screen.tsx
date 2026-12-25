import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { common, forAdults } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import {
  admit,
  authorizeMiniApp,
  cardMessage,
  HAND_OVER_TIMEOUT_MS,
  mayAsk,
  miniAppHref,
  miniAppKeys,
  miniAppPageHref,
  opening,
  personOf,
  QUIET_AFTER_NO_MS,
} from "@tokuly/core/miniapps";
import { answer, type Call, type Card, type Id, refuse } from "@tokuly/miniapp/protocol";
import { Flag, Info, MoreHorizontal, RotateCw, ShieldOff } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useNameOf, useNewest } from "#/components/identity";
import { LogoMark } from "#/components/ui/logo";
import { Menu } from "#/components/ui/menu";
import { OfflineInstead } from "#/components/ui/offline-line";
import { HeaderActions, HeaderButton, PageHeader } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { ReportDialog } from "#/features/engagement";
import { API_PATH } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { useMe, useSessionStatus } from "#/stores/session";
import {
  conversationName,
  type dev,
  messageClient,
  miniAppClient,
  NS,
  useConversation,
  useMiniApp,
} from "./api";
import { listenToFrame, reply } from "./bridge";
import { AppIcon } from "./parts";
import { ConsentSheet, FriendsSheet, ShareSheet } from "./sheets";

/** What the page reads from its address (`miniAppHref`). */
export interface MiniAppSearch {
  /** A card's path on the mini app's origin. */
  p?: string;
  /** The conversation it was opened from. */
  c?: string;
  /** The caller's own draft instead of the approved copy, in developer mode. */
  draft?: 1;
  /** The origin of the copy opened, which the page's policy lets it frame. */
  o?: string;
}

/** A call that waits for the person. */
type Waiting =
  | { id: Id; kind: "consent"; scopes: dev.ScopeInfo[]; call: Call }
  | { id: Id; kind: "friends"; max: number }
  /** `clientId` is the message's, made once: a retry after a lost answer posts it once. */
  | { id: Id; kind: "share"; card: Card; clientId: string };

/**
 * `/miniapps/<id>`: runs an approved mini app, or with `draft=1` the
 * developer their own draft, in a sandboxed frame, with
 * Tokuly's bar above it, and answers its bridge calls (`docs/develop/miniapps.md`).
 */
export function MiniAppScreen({ appId, search }: { appId: string; search: MiniAppSearch }) {
  const { t } = useTranslation(NS);
  const status = useSessionStatus();
  const query = useMiniApp(status === "signedIn" ? appId : "", Boolean(search.draft));

  if (status === "unknown" || (status === "signedIn" && query.isPending))
    return (
      <div className="grid h-dvh place-items-center bg-bg">
        <LogoMark className="size-20 animate-float" />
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
    const why = errorMessage(query.error, { namespace: NS });
    const back = search.c || search.draft ? wayBack(appId, search) : "/miniapps";
    if (forAdults(query.error)) return <Problem title={why} back={back} />;
    return <Problem title={t("unavailable.title")} body={why} back={back} />;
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

/** Where a mini app was opened from: a draft from its developer's page, any other from a chat or its own page. */
function wayBack(appId: string, { c, draft }: MiniAppSearch): string {
  if (draft) return `/developers/apps/${appId}`;
  return c ? `/chat/${c}` : miniAppPageHref(appId);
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
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const me = useMe();
  const frame = useRef<HTMLIFrameElement>(null);
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  /** What the consent sheet lists: still there while it closes. */
  const [asked, setAsked] = useState<dev.ScopeInfo[]>([]);
  /** The call waiting now, for work that finishes later: it answers only that one. */
  const pending = useRef<Id | null>(null);
  /** A sheet's hand-over is on its way: the sheet cannot be closed under it. */
  const [busy, setBusy] = useState(false);
  const [reloads, setReloads] = useState(0);
  const [reporting, setReporting] = useState(false);
  const quietUntil = useRef(0);
  const conversationId = search.c ?? "";
  // Where a card goes; one the person cannot see is no conversation at all.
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
          draft,
          origin: miniApp.origin,
        }),
      );
  }, [misnamed, miniApp.appId, miniApp.origin, search.p, conversationId, draft]);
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
    inConversation: Boolean(conversationId) && !readFailed(conversation),
    granted,
  });

  const send = (response: Parameters<typeof reply>[1]) => {
    if (frame.current) reply(frame.current, response);
  };

  /**
   * The people handed to the mini app, as the server gives them out: the
   * mini app's own ID for each, never Tokuly's ID or handle.
   */
  const handOver = async (id: Id, userIds: string[], single: boolean) => {
    try {
      const { people } = await miniAppClient().getMiniAppPeople({
        appId: miniApp.appId,
        userIds,
        draft,
      });
      const persons = people.map(personOf);
      send(answer(id, single ? persons[0] : persons));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
      send(refuse(id, "UNAVAILABLE", "the people could not be handed over"));
    }
  };

  /**
   * An authorization code, handed to the approved origin only (`reply`), or the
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
        miniAppClient().authorizeMiniApp({ appId: miniApp.appId, scopes, codeChallenge, draft }),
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
        return wait({ id, kind: "share", card: call.card, clientId: crypto.randomUUID() });
      case "authorize":
        return void authorize(id, call, answered);
      case "close":
        send(answer(id, { closed: true }));
        window.location.assign(back);
    }
  };

  const onCall = (id: Id, call: Call) => {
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
  const latest = useRef(onCall);
  useEffect(() => {
    latest.current = onCall;
  });
  // A reload is a new frame element to listen to.
  useEffect(() => {
    const element = frame.current;
    if (!element || misnamed || reloads < 0) return;
    return listenToFrame(element, (id, call) => latest.current(id, call));
  }, [misnamed, reloads]);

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

  const grant = async () => {
    if (waiting?.kind !== "consent") return;
    const { id, call } = waiting;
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
      if (pending.current !== id) return;
      settle();
      run(id, call, true);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    }
  };

  const shareCard = async () => {
    if (waiting?.kind !== "share") return;
    const { id, card, clientId } = waiting;
    try {
      await messageClient().sendMessage(
        {
          conversationId,
          clientId,
          text: cardMessage(card, window.location.origin, miniApp.appId),
        },
        { timeoutMs: HAND_OVER_TIMEOUT_MS },
      );
      if (pending.current !== id) return;
      send(answer(id, { shared: true }));
      settle();
      toast.success(t("share.done"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    }
  };

  const cancel = (code: "CONSENT_DENIED" | "CANCELLED") => {
    // A "no" while a "yes" is on its way would answer twice.
    if (busy) return;
    if (waiting) send(refuse(waiting.id, code, "the person said no"));
    quietUntil.current = Date.now() + QUIET_AFTER_NO_MS;
    settle();
  };

  const revoke = async () => {
    try {
      await miniAppClient().revokeMiniAppGrant({ appId: miniApp.appId });
      await queryClient.invalidateQueries({ queryKey: miniAppKeys.copies(miniApp.appId) });
      toast.success(t("menu.revoked"));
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
                    onSelect: () => setReloads(reloads + 1),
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
              waiting.id,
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
        to={conversationName(conversation.data, me?.user?.id, nameOf)}
        busy={busy}
        onShare={() => void handing(shareCard)}
        onCancel={() => cancel("CANCELLED")}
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
  const { t } = useTranslation(NS);
  return (
    <div className="grid h-dvh place-items-center bg-bg px-6">
      <div className="flex max-w-sm flex-col items-center gap-3 text-center">
        <LogoMark className="size-16" />
        <h1 className="text-xl font-black">{title}</h1>
        {body && <p className="text-sm leading-relaxed text-ink-soft">{body}</p>}
        {children ?? (
          <a
            href={back}
            className="pressable sticker inline-flex h-11 items-center rounded-full bg-surface px-5 font-black"
          >
            {t("back")}
          </a>
        )}
      </div>
    </div>
  );
}
