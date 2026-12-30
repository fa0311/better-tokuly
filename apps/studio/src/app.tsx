import { useQueryClient } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { rereadOnWelcome } from "@tokuly/core/query";
import { videoKeys } from "@tokuly/core/video/keys";
import { BarChart3, Layers, LogOut, Radio, Scissors, ShieldCheck } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { LoadFailed } from "#/components/load-failed";
import { VersionScreen } from "#/features/app-update/version-screen";
import { ChatWindowProvider } from "#/features/chat/chat-window";
import { followOwnStreams } from "#/features/chat/room";
import { Rooms } from "#/features/chat/rooms";
import { ClipDialog } from "#/features/clips/clip-dialog";
import { ClipsView } from "#/features/clips/clips-view";
import { ModerationView } from "#/features/moderation/moderation-view";
import { followNotices } from "#/features/notices/notices";
import { NoticesButton } from "#/features/notices/notices-button";
import { OverlaysView } from "#/features/overlays/overlays-view";
import { ServerScreen } from "#/features/server/server-screen";
import { KeychainToast } from "#/features/session/keychain-note";
import { SignInScreen } from "#/features/session/sign-in-screen";
import { CreateStreamDialog } from "#/features/streams/create-dialog";
import { useMyChannels } from "#/features/streams/queries";
import { ReportsView } from "#/features/streams/reports-view";
import { NoChannel, StreamList } from "#/features/streams/stream-list";
import { StreamView } from "#/features/streams/stream-view";
import { useSession } from "#/lib/account";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { SERVER_URL } from "#/lib/config";
import { useKeychainPatience } from "#/lib/desktop";
import { realtime } from "#/lib/realtime";

export function App() {
  const mismatch = useSyncExternalStore(
    (listener) => api.versionGate.subscribe(listener),
    () => api.versionGate.mismatch,
  );
  if (!SERVER_URL) return <ServerScreen />;
  return (
    <>
      <OnServer />
      {mismatch && <VersionScreen mismatch={mismatch} />}
    </>
  );
}

function OnServer() {
  const { t } = useTranslation("common");
  const session = useSession();
  const keychain = useKeychainPatience();
  const [changingServer, setChangingServer] = useState(false);
  // While the system asks the person before the keychain answers, the start is theirs: the sign-in
  // screen says why, and is the one they go on with if there is nothing to resume.
  if (session.status === "unknown" && session.unanswered && !changingServer)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
        <LoadFailed
          query={{
            error: session.unanswered,
            isFetching: Boolean(session.asking),
            refetch: () => api.session.refresh(),
          }}
        />
        <Button variant="ghost" size="sm" onClick={() => setChangingServer(true)}>
          {t("version.otherServer")}
        </Button>
      </div>
    );
  if (session.status === "unknown" && !session.unanswered && keychain === "quiet")
    return <div className="h-full" data-testid="starting" />;
  if (session.status !== "signedIn")
    return changingServer ? (
      <ServerScreen onBack={() => setChangingServer(false)} />
    ) : (
      <SignInScreen onChangeServer={() => setChangingServer(true)} />
    );
  return (
    <ChatWindowProvider>
      <Studio name={session.me.user?.displayName ?? ""} />
      <KeychainToast />
    </ChatWindowProvider>
  );
}

function Studio({ name }: { name: string }) {
  const { t } = useTranslation("studio");
  const queryClient = useQueryClient();
  const channels = useMyChannels();
  const [channelId, setChannelId] = useState("");
  const [streamId, setStreamId] = useState("");
  const [creating, setCreating] = useState(false);
  /** The clip looked at, over whatever view. */
  const [clipId, setClipId] = useState("");
  const [view, setView] = useState<"streams" | "reports" | "clips" | "overlays" | "moderation">(
    "streams",
  );

  useEffect(() => {
    const offOwn = followOwnStreams(queryClient, setClipId);
    const offNotices = followNotices();
    // Lists and stream pages read before the user's stream was in place may lack a push.
    const offWelcome = rereadOnWelcome(queryClient, realtime, [
      liveKeys.lists,
      liveKeys.streams,
      videoKeys.myChannels,
    ]);
    realtime.start();
    return () => {
      offOwn();
      offNotices();
      offWelcome();
      realtime.stop();
    };
  }, [queryClient]);

  const list = channels.data ?? [];
  const channel: video.Channel | undefined =
    list.find((candidate) => candidate.summary?.id === channelId) ?? list[0];
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b-2 border-line bg-surface px-4">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand text-on-brand">
          <Radio className="size-4" />
        </span>
        <span className="shrink-0 font-black max-xl:hidden">{t("appName")}</span>
        <nav className="flex shrink-0 gap-1 xl:ml-2" aria-label={t("views.label")}>
          {(
            [
              ["streams", <Radio key="streams" />, t("streams.title")],
              ["reports", <BarChart3 key="reports" />, t("live:studio.reports")],
              ["clips", <Scissors key="clips" />, t("live:clip.listTitle")],
              ["overlays", <Layers key="overlays" />, t("live:overlays.title")],
              ["moderation", <ShieldCheck key="moderation" />, t("live:moderation.title")],
            ] as const
          ).map(([name, icon, label]) => (
            <button
              key={name}
              type="button"
              aria-current={view === name ? "page" : undefined}
              onClick={() => setView(name)}
              className={cn(
                "flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-black [&>svg]:size-4 xl:px-3.5",
                view === name ? "bg-brand-soft text-ink" : "text-ink-soft hover:bg-surface-2",
              )}
            >
              {icon}
              {label}
            </button>
          ))}
        </nav>
        {/* The moderation has a picker of its own, with the channels of others the person moderates. */}
        {list.length > 1 && view !== "moderation" && (
          <select
            aria-label={t("live:studio.channelPicker")}
            className="h-9 min-w-24 max-w-48 rounded-full border-2 border-line bg-surface px-3 text-sm font-bold"
            value={channel?.summary?.id ?? ""}
            onChange={(event) => {
              setChannelId(event.target.value);
              setStreamId("");
            }}
          >
            {list.map((candidate) => (
              <option key={candidate.summary?.id} value={candidate.summary?.id}>
                {candidate.summary?.name}
              </option>
            ))}
          </select>
        )}
        <span className="min-w-0 flex-1 truncate text-right text-sm font-bold text-ink-soft">
          {/* A narrow window has no room to say it in. */}
          <span className="max-xl:hidden">{t("account.signedInAs", { name })}</span>
        </span>
        <NoticesButton />
        <Button
          variant="ghost"
          size="sm"
          icon={<LogOut />}
          onClick={async () => {
            await api.session.signOut();
            // Everything held for the account goes with the page.
            window.location.reload();
          }}
        >
          <span className="max-xl:sr-only">{t("account.signOut")}</span>
        </Button>
      </header>
      {view === "moderation" ? (
        <ModerationView
          channelId={channel?.summary?.id}
          onOwnChannel={(id) => {
            setChannelId(id);
            setStreamId("");
          }}
        />
      ) : channels.isPending ? null : !channel?.summary ? (
        <NoChannel />
      ) : view === "reports" ? (
        <ReportsView
          key={channel.summary.id}
          channelId={channel.summary.id}
          onOpen={(id) => {
            setStreamId(id);
            setView("streams");
          }}
        />
      ) : view === "clips" ? (
        <ClipsView key={channel.summary.id} channelId={channel.summary.id} onOpen={setClipId} />
      ) : view === "overlays" ? (
        <OverlaysView key={channel.summary.id} channelId={channel.summary.id} />
      ) : (
        <div className="flex min-h-0 flex-1">
          <aside className="flex w-72 shrink-0 flex-col border-r-2 border-line p-3">
            <StreamList
              channel={channel}
              selectedId={streamId}
              onSelect={setStreamId}
              onCreate={() => setCreating(true)}
            />
          </aside>
          <main className="min-w-0 flex-1">
            {streamId ? (
              <StreamView streamId={streamId} onOpenClip={setClipId} />
            ) : (
              <div className="grid h-full place-items-center p-6 text-center">
                <div>
                  <p className="text-5xl" aria-hidden>
                    🎙️
                  </p>
                  <h1 className="mt-3 text-xl font-black">{t("streams.pick")}</h1>
                  <p className="mt-2 text-sm text-ink-soft">{t("streams.pickLead")}</p>
                </div>
              </div>
            )}
          </main>
          <CreateStreamDialog
            channelId={channel.summary.id}
            open={creating}
            onClose={() => setCreating(false)}
            onCreated={setStreamId}
          />
        </div>
      )}
      <Rooms
        channelIds={list.flatMap((candidate) => candidate.summary?.id ?? [])}
        streamId={streamId}
      />
      <ClipDialog clipId={clipId} onClose={() => setClipId("")} />
    </div>
  );
}
