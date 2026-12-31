import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { REFUSED } from "@tokuly/core/actions";
import { byteSize } from "@tokuly/core/format/bytes";
import {
  BellRing,
  ChevronRight,
  Download,
  PartyPopper,
  RefreshCw,
  Signal,
  Smartphone,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { Page, Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { Row } from "#/components/ui/row";
import { useAppStoreUrl } from "#/lib/app-store";
import { cn } from "#/lib/cn";
import { askForNewBuild, loadNewBuild } from "#/lib/deploy";
import { useTranslation } from "#/lib/use-translation";
import { useNewBuild } from "#/lib/version-notice";
import {
  hasGuide,
  type InstallWay,
  openInstallGuide,
  promptInstall,
  useInstall,
  useInstallWay,
  useIsStandalone,
} from "./install";
import { PREFER_PWA } from "./install-offer";
import { OpenInApp } from "./open-in-app";
import { isIos } from "./platform";
import { clearOfflineData, useWorker } from "./service-worker";
import { offlineData, storageUse, usedPercent } from "./storage";

/** Everything this page reads about the device; refetched after an action that changes it. */
const pwaKeys = {
  all: ["pwa"] as const,
  push: ["pwa", "push"] as const,
  offline: ["pwa", "offline"] as const,
  storage: ["pwa", "storage"] as const,
};

/**
 * "アプリとして使う": installing Tokuly, and how it stands on this device —
 * installed or not, push, offline readiness, the version, and the room it
 * takes, with a way to free it.
 */
export function AppScreen() {
  const { t } = useTranslation("pwa");
  return (
    <Page wide title={t("title")} back="/settings">
      {/* One column on phones; wide screens put the state next to installing and storage. */}
      <div className="grid gap-x-8 gap-y-7 lg:grid-cols-2 lg:items-start">
        <div className="flex min-w-0 flex-col gap-7">
          {/* The main way in first (`PREFER_PWA`); neither hides the other. */}
          {PREFER_PWA ? (
            <>
              <InstallCard />
              <AppCard />
            </>
          ) : (
            <>
              <AppCard />
              <InstallCard />
            </>
          )}
          <StorageGroup />
        </div>
        <Group title={t("status.title")} className="beside-lg">
          {/* The two that are read, and whose lines change, are last: they move no other. */}
          <InstallRow />
          <VersionRow />
          <PushRow />
          <OfflineRow />
        </Group>
      </div>
    </Page>
  );
}

// ── Installing ──────────────────────────────────────────────────────

/** The phone app, where the deployment says where to get it for this phone (`useAppStoreUrl`). */
function AppCard() {
  const { t } = useTranslation("pwa");
  const store = useAppStoreUrl();
  const installed = useIsStandalone();
  if (!store || installed) return null;
  return (
    <section className="sticker rounded-card bg-sun p-5 text-[#17122b]">
      <div className="flex items-center gap-4">
        <img src="/icon.svg" alt="" className="sticker-sm size-16 shrink-0 rounded-[22%]" />
        <div className="min-w-0 flex-1 [word-break:auto-phrase]">
          <Heading>{t("banner.appTitle")}</Heading>
          <p className="mt-0.5 text-sm font-normal leading-snug">{t("banner.appBody")}</p>
        </div>
      </div>
      <Button
        size="lg"
        block
        className="mt-5"
        icon={<Download className="size-5" />}
        onClick={() => window.open(store, "_blank", "noopener")}
      >
        {t("app.get")}
      </Button>
      <div className="mt-3 text-center">
        <OpenInApp className="text-[#17122b]" />
      </div>
    </section>
  );
}

function InstallCard() {
  const { t } = useTranslation("pwa");
  const way = useInstallWay();
  const justInstalled = useInstall((state) => state.justInstalled);
  const [busy, setBusy] = useState(false);

  if (way === "installed" || justInstalled) {
    return (
      // Drawn by hand: the card that says the app is there now.
      <section className="sticker flex items-center gap-4 rounded-card bg-lime p-5 text-[#17122b]">
        <span className="sticker-sm grid size-14 shrink-0 place-items-center rounded-2xl bg-white">
          <PartyPopper className="size-7 animate-wiggle" />
        </span>
        <div className="min-w-0 flex-1">
          <Heading>
            {way === "installed" ? t("install.installedTitle") : t("install.justInstalledTitle")}
          </Heading>
          <p className="mt-0.5 text-sm font-normal leading-relaxed">
            {way === "installed" ? t("install.installedBody") : t("install.justInstalledBody")}
          </p>
        </div>
      </section>
    );
  }

  const install = async () => {
    setBusy(true);
    await promptInstall();
    setBusy(false);
  };

  return (
    <section className="sticker rounded-card bg-surface p-5">
      <div className="flex items-center gap-4">
        <img src="/icon.svg" alt="" className="sticker-sm size-16 shrink-0 rounded-[22%]" />
        <Heading level={1} className="flex-1 text-balance [word-break:auto-phrase]">
          {t("install.title")}
        </Heading>
      </div>
      <ul className="mt-4 flex flex-col gap-2.5">
        <Perk icon={<Zap />} tint="bg-sun">
          {t("install.perks.fast")}
        </Perk>
        <Perk icon={<BellRing />} tint="bg-pink">
          {t("install.perks.push")}
        </Perk>
        <Perk icon={<Signal />} tint="bg-sky">
          {t("install.perks.calm")}
        </Perk>
      </ul>
      {hasGuide(way) ? (
        <Button size="lg" block className="mt-5" onClick={openInstallGuide}>
          {t("install.howTo")}
        </Button>
      ) : (
        // The browser offers its dialog a while after the page opened, and takes it back once it was used: the
        // button and the hint have the same place, so that nothing under them moves.
        <div className="mt-5 grid min-h-14 items-center *:col-start-1 *:row-start-1">
          <p
            className={cn(
              "rounded-2xl bg-surface-2 px-4 py-3 text-sm font-normal leading-relaxed text-ink-soft [word-break:auto-phrase]",
              way === "prompt" && "invisible",
            )}
          >
            {t(`install.hints.${hintKey(way)}`)}
          </p>
          {way === "prompt" && (
            <Button
              size="lg"
              block
              icon={<Download className="size-5" />}
              loading={busy}
              onClick={install}
            >
              {t("install.install")}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

/** The hint for browsers that install from their own menus, or not at all. */
function hintKey(way: InstallWay): "menu" | "macDock" | "none" {
  if (way === "menu" || way === "prompt") return "menu";
  return way === "mac-dock" ? "macDock" : "none";
}

function Perk({ icon, tint, children }: { icon: ReactNode; tint: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 font-bold">
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-xl border-2 border-ink text-[#17122b] [&>svg]:size-4",
          tint,
        )}
      >
        {icon}
      </span>
      {children}
    </li>
  );
}

// ── State ───────────────────────────────────────────────────────────

function InstallRow() {
  const { t } = useTranslation("pwa");
  const installed = useIsStandalone();
  return (
    <Standing
      icon={<Smartphone />}
      tint="bg-lime"
      label={t("status.install.label")}
      hint={installed ? t("status.install.yesHint") : t("status.install.noHint")}
      chip={
        <StateChip tone={installed ? "good" : "off"}>
          {installed ? t("status.install.yes") : t("status.install.no")}
        </StateChip>
      }
    />
  );
}

type PushState = "on" | "off" | "blocked" | "unsupported";

/** Whether this browser holds a push subscription it may use. The notification settings know the rest. */
async function pushState(): Promise<PushState> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window))
    return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission !== "granted") return "off";
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ? "on" : "off";
}

function PushRow() {
  const { t } = useTranslation("pwa");
  const installed = useIsStandalone();
  // Unread is quiet: this browser is asked, not the server, and the row leads to the settings, which ask
  // again.
  const push = useQuery({ queryKey: pwaKeys.push, queryFn: pushState, staleTime: 0 });
  if (push.isLoading) return <Held />;
  const state = push.data;
  // iOS only has push for the installed app: say what would turn "not supported" around.
  const needsInstall =
    state === "unsupported" && !installed && isIos(navigator.userAgent, navigator.maxTouchPoints);
  return (
    <Link
      to="/notifications/settings"
      aria-label={t("status.push.open")}
      className="block rounded-2xl transition-colors hover:bg-surface-2"
    >
      <Standing
        icon={<BellRing />}
        tint="bg-pink"
        label={t("status.push.label")}
        hint={
          state
            ? t(needsInstall ? "status.push.needsInstallHint" : `status.push.${state}Hint`)
            : undefined
        }
        chip={
          state && (
            <StateChip tone={state === "on" ? "good" : state === "blocked" ? "warn" : "off"}>
              {t(`status.push.${state}`)}
            </StateChip>
          )
        }
        trailing={<ChevronRight className="size-5 shrink-0 text-ink-faint" />}
      />
    </Link>
  );
}

function OfflineRow() {
  const { t } = useTranslation("pwa");
  const status = useWorker((state) => state.status);
  // The worker stores the offline page while it installs: look again once it runs.
  // Unread is quiet: this browser's own store is asked; what cannot be read there is not ready.
  const offline = useQuery({
    queryKey: [...pwaKeys.offline, status],
    queryFn: offlineData,
    staleTime: 0,
  });
  if (offline.isLoading) return <Held />;
  const state =
    status === "unsupported" || status === "failed"
      ? "unsupported"
      : status === "active" && offline.data?.ready
        ? "ready"
        : "preparing";
  return (
    <Standing
      icon={<Signal />}
      tint="bg-sky"
      label={t("status.offline.label")}
      hint={t(
        state === "ready" && offline.data?.app
          ? "status.offline.appHint"
          : `status.offline.${state}Hint`,
      )}
      chip={
        <StateChip tone={state === "ready" ? "good" : "off"}>
          {t(`status.offline.${state}`)}
        </StateChip>
      }
    />
  );
}

function VersionRow() {
  const { t } = useTranslation("pwa");
  const updateReady = useNewBuild();
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    const found = await askForNewBuild();
    setChecking(false);
    // A found update announces itself (this row and the card).
    if (!found) toast.success(t("status.version.upToDate"));
  };

  return (
    <Standing
      icon={<Sparkles />}
      tint="bg-sun"
      label={t("status.version.label")}
      hint={updateReady ? t("status.version.updateHint") : t("status.version.latestHint")}
      // The button says it, and has the room.
      chip={!updateReady && <StateChip tone="good">{t("status.version.latest")}</StateChip>}
      trailing={
        updateReady ? (
          <Button size="sm" onClick={loadNewBuild}>
            {t("status.version.apply")}
          </Button>
        ) : (
          // On a phone the words need the room: its icon stands alone there.
          <Button
            size="sm"
            variant="secondary"
            className="max-sm:w-9 max-sm:gap-0 max-sm:px-0"
            icon={<RefreshCw className="size-4" />}
            loading={checking}
            onClick={check}
          >
            <span className="max-sm:sr-only">{t("status.version.check")}</span>
          </Button>
        )
      }
    />
  );
}

// ── Storage ─────────────────────────────────────────────────────────

function StorageGroup() {
  const { t, i18n } = useTranslation("pwa");
  const queryClient = useQueryClient();
  // Unread is quiet: this browser is asked, and "storage.unknown" says that it does not tell.
  const use = useQuery({ queryKey: pwaKeys.storage, queryFn: storageUse, staleTime: 0 });
  // Unread is quiet: this browser's own store is asked; the count is left out.
  const offline = useQuery({ queryKey: pwaKeys.offline, queryFn: offlineData, staleTime: 0 });
  const [confirming, setConfirming] = useState(false);

  const clear = async () => {
    try {
      await clearOfflineData();
      toast.success(t("storage.cleared"));
    } catch {
      toast.error(t("storage.clearFailed"));
      return REFUSED;
    }
    void queryClient.invalidateQueries({ queryKey: pwaKeys.all });
  };

  return (
    <Group title={t("storage.title")} lead={t("storage.lead")} padded>
      {use.isLoading || offline.isLoading ? (
        // As high as what is read: the size, the bar, the most there may be, the count.
        <Skeleton className="h-[7.875rem]" />
      ) : use.data ? (
        <>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-3xl font-black" data-testid="storage-used">
              {byteSize(use.data.usedBytes, i18n.language)}
            </span>
            <span className="text-sm font-bold text-ink-soft">{t("storage.used")}</span>
          </p>
          <ProgressBar
            className="mt-3"
            label={t("storage.meter")}
            value={usedPercent(use.data) / 100}
          />
          <p className="mt-2 text-sm text-ink-soft">
            {t("storage.of", { quota: byteSize(use.data.quotaBytes, i18n.language) })}
          </p>
        </>
      ) : (
        <p className="text-sm leading-relaxed text-ink-soft">{t("storage.unknown")}</p>
      )}
      {!use.isLoading && offline.data && (
        <p className="mt-4 text-sm font-bold" data-testid="offline-files">
          {t("storage.files", { count: offline.data.files })}
        </p>
      )}
      <Button
        variant="secondary"
        block
        className="mt-4"
        icon={<Trash2 className="size-4" />}
        onClick={() => setConfirming(true)}
      >
        {t("storage.clear")}
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("storage.clearTitle")}
        description={t("storage.clearBody")}
        confirmLabel={t("storage.clearConfirm")}
        danger
        send={clear}
      />
    </Group>
  );
}

// ── Pieces ──────────────────────────────────────────────────────────

/** A titled card of related things, as on the settings screens. */
function Group({
  title,
  lead,
  padded,
  className,
  children,
}: {
  title: string;
  lead?: string /** A card that pads its content; otherwise rows reach its edge. */;
  padded?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("min-w-0", className)}>
      <Heading className="px-1">{title}</Heading>
      {lead && <p className="mt-0.5 px-1 text-sm leading-relaxed text-ink-soft">{lead}</p>}
      <div className={cn("sticker mt-3 rounded-card bg-surface", padded ? "p-4" : "p-2")}>
        {children}
      </div>
    </section>
  );
}

/** One fact about the app on this device: what it is, how it stands, and (sometimes) what to do about it. */
function Standing({
  icon,
  tint,
  label,
  hint,
  chip,
  trailing,
}: {
  icon: ReactNode;
  tint: string;
  label: string;
  hint?: string;
  chip: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <Row
      leading={
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink text-[#17122b] [&>svg]:size-5",
            tint,
          )}
        >
          {icon}
        </span>
      }
      title={label}
      badges={chip}
      below={
        hint && (
          <span className="mt-0.5 text-sm leading-snug text-ink-soft [word-break:auto-phrase]">
            {hint}
          </span>
        )
      }
    >
      {trailing}
    </Row>
  );
}

const TONES = {
  good: "bg-lime text-[#17122b]",
  warn: "bg-sun text-[#17122b]",
  off: "bg-surface-2 text-ink-soft",
} as const;

/** A small state label. The text carries the meaning, the colour only backs it up. */
function StateChip({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-black",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}
