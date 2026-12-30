import { byteSize } from "@tokuly/core/format/bytes";
import { type OfferedRelease, olderThan, releaseFor, updateFor } from "@tokuly/core/server";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, Linking, Pressable, Text, View } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as v from "valibot";
import { create } from "zustand";
import { Button } from "#/components/button";
import { FullScreenModal } from "#/components/full-screen-modal";
import { LoadFailed } from "#/components/page";
import { ServerScreen } from "#/features/session/server-screen";
import { api, versionGate } from "#/lib/api";
import { useOnAppActive } from "#/lib/app-state";
import { SERVER_URL } from "#/lib/config";
import { apkInstaller } from "#/platform/apk-install";
import { appVersion, osKind } from "#/platform/device";
import { readSecure, writeSecure } from "#/platform/secure-storage";
import { Blocked } from "./blocked";
import { OldServer } from "./old-server";
import {
  apkOf,
  backToFront,
  resetUpdate,
  selfUpdates,
  startUpdate,
  sweepUpdates,
  useSelfUpdate,
} from "./self-update";

/**
 * Keeping the app current. The server says which app versions are current (`/app-stores.json`:
 * `latest`, the newest release, and `prerelease`, the newest pre-release, from the official
 * releases unless its operator set one; `minimum`; and where this phone's platform gets each, see
 * docs/operate/configuration.md, "The app"). An app on a pre-release is offered the newer of the
 * two, an app on a release only a newer release (`updateFor`): a card says a new version is out,
 * with a button to where it is to be had; "later" keeps it away until the next version. Older than
 * `minimum`, or refused by the server for its version of the API (`versionGate`), a screen over
 * everything says the app has to be updated to go on; an older server has one of its own
 * (`old-server.tsx`). Nothing set, nothing
 * shows. Read when the app starts and each time it comes back to the front. An app installed from
 * GitHub's APK downloads and installs the update itself (`self-update.ts`, from `releases`).
 */

function OfferedReleaseSchema() {
  return v.object({
    version: v.string(),
    url: v.string(),
    publishedAt: v.fallback(v.nullable(v.string()), null),
    apk: v.fallback(
      v.nullable(v.object({ url: v.string(), sha256: v.string(), size: v.number() })),
      null,
    ),
  });
}

const AppReleaseSchema = v.object({
  android: v.fallback(v.nullable(v.string()), null),
  ios: v.fallback(v.nullable(v.string()), null),
  latest: v.fallback(v.nullable(v.string()), null),
  prerelease: v.fallback(v.nullable(v.string()), null),
  androidPrerelease: v.fallback(v.nullable(v.string()), null),
  minimum: v.fallback(v.nullable(v.string()), null),
  // The official releases, for an app installed from GitHub's APK.
  releases: v.fallback(
    v.nullable(
      v.object({
        stable: v.fallback(v.nullable(OfferedReleaseSchema()), null),
        prerelease: v.fallback(v.nullable(OfferedReleaseSchema()), null),
      }),
    ),
    null,
  ),
});
type AppRelease = v.InferOutput<typeof AppReleaseSchema>;

/** The version whose card was waved away: it comes back for a newer one. */
const DISMISSED_KEY = "tokuly.update.dismissed";
/** At most one look per this long, however often the app comes back to the front. */
const LOOK_EVERY_MS = 60 * 60_000;

interface UpdateState {
  release: AppRelease | null;
  dismissed: string | null;
  lookedAt: number;
}

const useUpdate = create<UpdateState>(() => ({ release: null, dismissed: null, lookedAt: 0 }));
/** For tests: what was read and waved away. */
export const appUpdateStore = useUpdate;

async function look(force = false): Promise<void> {
  if (!SERVER_URL) return;
  const now = Date.now();
  if (!force && now - useUpdate.getState().lookedAt < LOOK_EVERY_MS) return;
  useUpdate.setState({ lookedAt: now });
  try {
    const response = await fetch(`${SERVER_URL}/app-stores.json`, {
      // The file is cached for an hour on the way; a raised minimum has to be seen at the next look.
      headers: { accept: "application/json", "cache-control": "no-cache" },
    });
    if (!response.ok) return;
    const parsed = v.safeParse(AppReleaseSchema, await response.json());
    if (parsed.success) useUpdate.setState({ release: parsed.output });
  } catch {
    // Offline, or no file there: nothing to say, the next start looks again.
  }
}

/** Where this phone gets `version` of the app (`latest` when not given), only an `https` address. */
function updateUrl(release: AppRelease, version?: string | null): string | null {
  const url =
    osKind === "ios"
      ? release.ios
      : version && version !== release.latest && version === release.prerelease
        ? release.androidPrerelease
        : release.android;
  return url && /^https:\/\/\S+$/.test(url) ? url : null;
}

/** Decided once: the build flag and the installer do not change while the app runs. */
const selfUpdate = selfUpdates();

/** The card for a new version and the screen for one too old; mounted once, above every screen. */
export function AppUpdate() {
  const release = useUpdate((state) => state.release);
  const dismissed = useUpdate((state) => state.dismissed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (selfUpdate) sweepUpdates();
    void readSecure(DISMISSED_KEY)
      .then((value) => useUpdate.setState({ dismissed: value }))
      .catch(() => undefined)
      .finally(() => setReady(true));
    void look(true);
  }, []);
  useOnAppActive(() => {
    backToFront();
    void look();
  });

  const mismatch = useVersionMismatch();
  // Where the new version is to be had may have been read long ago, or not at all.
  useEffect(() => {
    if (mismatch === "CLIENT_OUTDATED") void look(true);
  }, [mismatch]);

  if (mismatch === "SERVER_OUTDATED")
    return (
      <OverEverything>{(otherServer) => <OldServer otherServer={otherServer} />}</OverEverything>
    );
  if (!ready || (!release && !mismatch)) return null;
  // Installed from GitHub's APK: the release it updates itself to, with its APK.
  const offered = selfUpdate ? releaseFor(appVersion, release?.releases) : null;
  const own = apkOf(offered) ? offered : null;
  const next = own?.version ?? (release && updateFor(appVersion, release));
  const url = offered ? httpsOnly(offered.url) : release && updateUrl(release, next);
  if (mismatch || olderThan(appVersion, release?.minimum))
    return (
      <OverEverything>
        {(otherServer) => <TooOld url={url} own={own} otherServer={otherServer} />}
      </OverEverything>
    );
  if ((own || url) && next && dismissed !== next)
    return <NewVersion latest={next} url={url} own={own} />;
  return null;
}

/**
 * In place of the app while the server does not answer who is signed in and the phone remembers
 * nobody (`unanswered`): it is asked again by itself, and at once by the button.
 */
export function NoAnswer({ error, asking = false }: { error: unknown; asking?: boolean }) {
  return (
    <OverEverything>
      {(otherServer) => (
        <View className="flex-1 justify-center gap-3 bg-bg px-4">
          <LoadFailed
            testID="start-unanswered"
            error={error}
            reads={[{ isFetching: asking, refetch: () => api().session.refresh() }]}
          />
          {otherServer}
        </View>
      )}
    </OverEverything>
  );
}

function useVersionMismatch() {
  return useSyncExternalStore(
    (changed) => versionGate.subscribe(changed),
    () => versionGate.mismatch,
  );
}

/**
 * A screen that nothing of the app gets in front of, sheets and modal screens included. Another
 * server may well speak this app's version: the way to one is always on it.
 */
function OverEverything({ children }: { children(otherServer: React.ReactNode): React.ReactNode }) {
  const { t } = useTranslation("common");
  const [choosing, setChoosing] = useState(false);
  const back = () => setChoosing(false);
  return (
    <FullScreenModal
      visible
      stays
      animation="fade"
      onClose={() => (choosing ? back() : BackHandler.exitApp())}
    >
      {choosing ? (
        <ChooseServer onBack={back} />
      ) : (
        children(
          <Button
            testID="other-server"
            variant="ghost"
            size="lg"
            block
            onPress={() => setChoosing(true)}
          >
            {t("version.otherServer")}
          </Button>,
        )
      )}
    </FullScreenModal>
  );
}

function ChooseServer({ onBack }: { onBack(): void }) {
  const { t } = useTranslation("common");
  const insets = useSafeAreaInsets();
  return (
    <KeyboardProvider>
      <View
        className="flex-1 bg-bg px-4"
        style={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom }}
      >
        <Button testID="server-back" variant="ghost" size="sm" onPress={onBack}>
          {t("version.back")}
        </Button>
        <ServerScreen onBack={onBack} />
      </View>
    </KeyboardProvider>
  );
}

const httpsOnly = (url: string) => (/^https:\/\/\S+$/.test(url) ? url : null);

function NewVersion({
  latest,
  url,
  own,
}: {
  latest: string;
  url: string | null;
  own: OfferedRelease | null;
}) {
  const { t } = useTranslation("mobile");
  const insets = useSafeAreaInsets();
  // Past its button, the update's steps take the card's width, under what it says.
  const busy = useSelfUpdate((state) => own !== null && state.step.kind !== "idle");
  const later = () => {
    useUpdate.setState({ dismissed: latest });
    void writeSecure(DISMISSED_KEY, latest).catch(() => undefined);
  };
  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 0, right: 0, top: insets.top + 8 }}
      className="items-center px-4"
    >
      {/* Drawn by hand: the update that waits, over the page, with its two ways. */}
      <View
        testID="app-update-card"
        accessibilityRole="alert"
        className={`w-full max-w-md gap-3 rounded-3xl border-2 border-ink bg-sun p-3 ${
          busy ? "" : "flex-row items-center"
        }`}
      >
        <View className="min-w-0 flex-1">
          <Text className="font-black text-[#17122b]">{t("update.title")}</Text>
          <Text className="text-[13px] text-[#17122b]">
            {t("update.body", { version: latest, installed: appVersion })}
          </Text>
          <Pressable
            testID="app-update-later"
            accessibilityRole="button"
            onPress={later}
            hitSlop={8}
            className="mt-1 self-start"
          >
            <Text className="text-[13px] font-bold text-[#17122b] underline">
              {t("update.later")}
            </Text>
          </Pressable>
        </View>
        {own ? (
          <SelfUpdate release={own} url={url} size="sm" />
        ) : (
          url && (
            <Button testID="app-update-open" size="sm" onPress={() => void Linking.openURL(url)}>
              {t("update.open")}
            </Button>
          )
        )}
      </View>
    </View>
  );
}

function TooOld({
  url,
  own,
  otherServer,
}: {
  url: string | null;
  own: OfferedRelease | null;
  otherServer: React.ReactNode;
}) {
  const { t } = useTranslation("mobile");
  return (
    <Blocked
      testID="app-update-required"
      title={t("common:version.oldAppTitle")}
      body={t(url || own ? "common:version.oldAppBody" : "common:version.oldAppBodyNoLink")}
    >
      <Text className="text-center text-sm text-ink-soft">
        {t("common:version.installed", { version: appVersion })}
      </Text>
      {own ? (
        <SelfUpdate release={own} url={url} size="lg" />
      ) : (
        url && (
          <Button
            testID="app-update-open"
            size="lg"
            block
            onPress={() => void Linking.openURL(url)}
          >
            {t("update.open")}
          </Button>
        )
      )}
      {otherServer}
    </Blocked>
  );
}

/**
 * The update of an app installed from GitHub's APK, in the card or on the blocking screen: the
 * button, then each step in a sentence (mobile data asked first, the download's progress, the
 * check, allowing installs from Tokuly, the system installer) and why it failed.
 */
function SelfUpdate({
  release,
  url,
  size,
}: {
  release: OfferedRelease;
  url: string | null;
  size: "sm" | "lg";
}) {
  const { t, i18n } = useTranslation("mobile");
  const step = useSelfUpdate((state) => state.step);
  const large = size === "lg";
  const line = (text: string, alert = false) => (
    <Text
      testID="app-update-step"
      accessibilityRole={alert ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      className={`text-[13px] ${large ? "text-center text-ink-soft" : "text-[#17122b]"}`}
    >
      {text}
    </Text>
  );
  const button = (label: string, onPress: () => void, testID: string) => (
    <Button testID={testID} size={size} block={large} onPress={onPress}>
      {label}
    </Button>
  );
  const box = (children: React.ReactNode) => (
    <View className={large ? "w-full items-stretch gap-3" : "w-full items-start gap-2"}>
      {children}
    </View>
  );

  switch (step.kind) {
    case "idle":
      return button(t("update.open"), () => void startUpdate(release), "app-update-open");
    case "cellular":
      return box(
        <>
          {line(t("update.cellular", { size: byteSize(step.size, i18n.language) }))}
          {button(
            t("update.download"),
            () => void startUpdate(release, true),
            "app-update-cellular-ok",
          )}
          <Pressable accessibilityRole="button" onPress={resetUpdate} hitSlop={8}>
            <Text className="text-[13px] font-bold text-ink underline">{t("update.notNow")}</Text>
          </Pressable>
        </>,
      );
    case "downloading": {
      const percent = step.fraction === null ? null : Math.round(step.fraction * 100);
      return box(
        <>
          {line(
            percent === null
              ? t("update.downloadingUnknown")
              : t("update.downloading", { percent }),
          )}
          <View className="h-2 w-full overflow-hidden rounded-full bg-black/15">
            <View
              testID="app-update-progress"
              className="h-full rounded-full bg-ink"
              style={{ width: `${percent ?? 5}%` }}
            />
          </View>
        </>,
      );
    }
    case "checking":
      return box(line(t("update.checking")));
    case "allow":
      return box(
        <>
          {line(t("update.allow"))}
          {button(
            t("update.allowOpen"),
            () => apkInstaller?.openInstallSettings(),
            "app-update-allow",
          )}
        </>,
      );
    case "installing":
      return box(line(t("update.installing")));
    case "failed":
      return box(
        <>
          {line(t(`update.failed.${step.reason}`), true)}
          {step.reason === "signer"
            ? url && button(t("update.page"), () => void Linking.openURL(url), "app-update-page")
            : button(t("update.retry"), () => void startUpdate(release), "app-update-retry")}
        </>,
      );
  }
}
